<?php

use App\Http\Middleware\CheckPlanAccess;
use App\Models\LoginHistory;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    Http::preventStrayRequests();
    $this->withoutMiddleware(CheckPlanAccess::class);
});

test('audit feed returns only a safe projection of the authenticated company history', function () {
    $company = User::factory()->create(['type' => 'company']);
    $otherCompany = User::factory()->create(['type' => 'company']);
    $staff = User::factory()->create(['type' => 'staff', 'created_by' => $company->id]);

    foreach (['manage-login-history', 'show-login-history'] as $name) {
        $staff->givePermissionTo(Permission::findOrCreate($name, 'web'));
    }

    $localRecord = LoginHistory::create([
        'user_id' => $staff->id,
        'created_by' => $company->id,
        'ip' => '192.0.2.1',
        'date' => now()->toDateString(),
        'details' => ['referrer_path' => '/private-fixture'],
        'type' => 'staff',
    ]);
    LoginHistory::create([
        'user_id' => $otherCompany->id,
        'created_by' => $otherCompany->id,
        'ip' => '192.0.2.2',
        'date' => now()->toDateString(),
        'details' => [],
        'type' => 'company',
    ]);
    LoginHistory::create([
        'user_id' => $otherCompany->id,
        'created_by' => $company->id,
        'ip' => '192.0.2.3',
        'date' => now()->toDateString(),
        'details' => [],
        'type' => 'company',
    ]);

    $response = $this->actingAs($staff)->getJson(route('security.audit-events.index', [
        'tenant_id' => $otherCompany->id,
    ]));

    $response->assertOk()->assertJsonPath('total', 1)->assertJsonCount(1, 'data');
    expect($response->headers->get('Cache-Control'))->toContain('no-store');
    expect($response->json('data.0'))->toEqual([
        'id' => $localRecord->id,
        'event' => 'sign_in',
        'actor_id' => $staff->id,
        'occurred_at' => $localRecord->created_at->toISOString(),
    ]);
});

test('audit feed requires authentication and both existing audit permissions', function () {
    $url = route('security.audit-events.index');
    $this->getJson($url)->assertUnauthorized();

    $company = User::factory()->create(['type' => 'company']);
    $company->givePermissionTo(Permission::findOrCreate('manage-login-history', 'web'));
    $this->actingAs($company)->getJson($url)->assertForbidden();
});

test('audit feed denies orphaned staff and platform actors even with audit permissions', function (string $type) {
    $actor = User::factory()->create(['type' => $type, 'created_by' => 0]);

    foreach (['manage-login-history', 'show-login-history'] as $name) {
        $actor->givePermissionTo(Permission::findOrCreate($name, 'web'));
    }

    $this->actingAs($actor)->getJson(route('security.audit-events.index'))->assertForbidden();
})->with(['staff', 'superadmin']);
