<?php

use App\Http\Middleware\CheckPlanAccess;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

test('inventory lots inherit product tenancy and require edit permission to register', function () {
    Http::preventStrayRequests();
    $this->withoutMiddleware(CheckPlanAccess::class);
    $company = User::factory()->create(['type' => 'company']);
    $other = User::factory()->create(['type' => 'company']);
    $owner = ['created_by' => $company->id];
    $category = DB::table('categories')->insertGetId($owner + ['name' => 'Test', 'slug' => 'test']);
    $unit = DB::table('units')->insertGetId($owner + ['name' => 'Each', 'short_name' => 'ea']);
    $product = DB::table('products')->insertGetId($owner + [
        'name' => 'Lot product', 'sku' => 'TEST-LOT', 'category_id' => $category, 'unit_id' => $unit, 'stock_quantity' => 5,
    ]);
    $url = route('products.batches.store', $product);
    $payload = ['lot_code' => 'lot-a', 'expires_on' => '2027-01-01'];
    $view = Permission::findOrCreate('view-products', 'web');
    $edit = Permission::findOrCreate('edit-products', 'web');
    $company->givePermissionTo($view);
    $other->givePermissionTo($view, $edit);
    $this->actingAs($company)->getJson($url)->assertNotFound();

    config(['advanced-inventory.batches_enabled' => true]);
    $this->postJson($url, $payload)->assertForbidden();
    $this->actingAs($other)->postJson($url, $payload)->assertNotFound();
    $this->getJson($url)->assertNotFound();

    $company->givePermissionTo($edit);
    $this->actingAs($company)->postJson($url, $payload)->assertCreated()->assertJsonPath('lot_code', 'LOT-A');
    $this->postJson($url, $payload)->assertOk();
    $this->postJson($url, array_replace($payload, ['expires_on' => '2027-02-01']))->assertConflict();
    $this->getJson($url)->assertOk()->assertJsonCount(1, 'data');
    $this->assertDatabaseCount('inventory_batches', 1);
    $this->assertDatabaseHas('products', ['id' => $product, 'stock_quantity' => 5]);

    config(['advanced-inventory.transfer_drafts_enabled' => true]);
    $source = DB::table('branches')->insertGetId($owner + ['name' => 'Source', 'address' => 'Fixture']);
    $destination = DB::table('branches')->insertGetId($owner + ['name' => 'Destination', 'address' => 'Fixture']);
    $foreign = DB::table('branches')->insertGetId(['created_by' => $other->id, 'name' => 'Foreign', 'address' => 'Fixture']);
    $draftUrl = route('inventory.transfer-drafts.store');
    $draft = [
        'inventory_batch_id' => DB::table('inventory_batches')->value('id'),
        'source_branch_id' => $source,
        'destination_branch_id' => $destination,
        'quantity' => 3,
    ];
    $this->postJson($draftUrl, array_replace($draft, ['destination_branch_id' => $foreign]))->assertUnprocessable();
    $this->postJson($draftUrl, $draft)->assertCreated()->assertJsonPath('status', 'draft');
    $this->actingAs($other)->getJson($draftUrl)->assertOk()->assertJsonCount(0, 'data');
    $this->assertDatabaseCount('inventory_transfer_drafts', 1);
    $this->assertDatabaseHas('products', ['id' => $product, 'stock_quantity' => 5]);
});
