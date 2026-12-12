<?php

use App\Services\JournalAmounts;

test('journal amounts balance using integer minor units', function () {
    expect((new JournalAmounts)->balancedTotal([
        ['debit_minor' => 125, 'credit_minor' => 0],
        ['debit_minor' => 0, 'credit_minor' => 100],
        ['debit_minor' => 0, 'credit_minor' => 25],
    ]))->toBe(125);
});

test('journal amounts refuse invalid or unbalanced postings', function (array $lines) {
    expect(fn () => (new JournalAmounts)->balancedTotal($lines))->toThrow(InvalidArgumentException::class);
})->with([
    'unbalanced' => [[['debit_minor' => 100, 'credit_minor' => 0], ['debit_minor' => 0, 'credit_minor' => 99]]],
    'two-sided' => [[['debit_minor' => 1, 'credit_minor' => 1], ['debit_minor' => 0, 'credit_minor' => 1]]],
    'overflow' => [[['debit_minor' => PHP_INT_MAX, 'credit_minor' => 0], ['debit_minor' => 1, 'credit_minor' => 0]]],
]);
