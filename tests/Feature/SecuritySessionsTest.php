<?php

use App\Http\Middleware\CheckPlanAccess;
use App\Http\Middleware\RejectRevokedSecuritySession;
use App\Models\User;
use App\Services\SecuritySessions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    Http::preventStrayRequests();
    $this->withoutMiddleware(CheckPlanAccess::class);
});

test('revoking other sessions preserves the current device and other users and records only a digest', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $previousToken = $owner->getRememberToken();
    $fixture = ['last_activity' => now()->timestamp, 'payload' => 'synthetic-payload'];

    DB::table('sessions')->insert([
        $fixture + ['id' => 'current-device', 'user_id' => $owner->id],
        $fixture + ['id' => 'old-device', 'user_id' => $owner->id],
        $fixture + ['id' => 'other-tenant', 'user_id' => $other->id],
    ]);

    $service = app(SecuritySessions::class);
    expect($service->revokeOthers($owner->id, 'current-device'))->toBe(1);
    expect($service->revokeOthers($owner->id, 'current-device'))->toBe(0);
    expect($owner->refresh()->getRememberToken())->not->toBe($previousToken);
    $this->assertDatabaseMissing('sessions', ['id' => 'old-device']);
    $this->assertDatabaseHas('sessions', ['id' => 'current-device']);
    $this->assertDatabaseHas('sessions', ['id' => 'other-tenant']);
    $this->assertDatabaseHas('security_session_revocations', [
        'user_id' => $owner->id,
        'session_digest' => $service->digest('old-device'),
    ]);
});

test('personal session routes are authenticated and disabled by default', function () {
    $route = route('security.sessions.index');
    $this->getJson($route)->assertUnauthorized();
    $this->actingAs(User::factory()->create())->getJson($route)->assertNotFound();
});

test('revoked session cookies are rejected even if their session row was recreated', function () {
    config(['security-center.sessions_enabled' => true, 'session.driver' => 'database']);
    $owner = User::factory()->create();
    $service = app(SecuritySessions::class);
    $id = str_repeat('d', 40);
    $service->revocations()->insert([
        'session_digest' => $service->digest($id),
        'user_id' => $owner->id,
        'revoked_at' => now(),
    ]);

    $session = app('session')->driver();
    $session->setId($id);
    $request = Request::create('/security/sessions', 'GET', [], [config('session.cookie') => $id], [], [
        'HTTP_ACCEPT' => 'application/json',
    ]);
    $request->setLaravelSession($session);
    $this->actingAs($owner);

    $response = app(RejectRevokedSecuritySession::class)->handle(
        $request,
        fn () => response()->noContent(),
    );
    expect($response->getStatusCode())->toBe(401);
    expect($session->getId())->not->toBe($id);
});

test('session actions require password confirmation and reject impersonation', function () {
    config(['security-center.sessions_enabled' => true, 'session.driver' => 'database']);
    $owner = User::factory()->create();
    $this->actingAs($owner);

    $this->deleteJson(route('security.sessions.destroy'))->assertStatus(423);
    $this->withSession([
        'auth.password_confirmed_at' => now()->timestamp,
        'impersonated_by' => User::factory()->create()->id,
    ])->deleteJson(route('security.sessions.destroy'))->assertForbidden();
    $this->getJson(route('security.sessions.index'))->assertForbidden();
    $this->assertDatabaseCount('security_session_revocations', 0);
});
