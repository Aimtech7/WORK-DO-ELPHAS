<?php

namespace App\Services;

use InvalidArgumentException;

class JournalAmounts
{
    public function balancedTotal(array $lines): int
    {
        if (count($lines) < 2) {
            throw new InvalidArgumentException('A journal needs at least two lines.');
        }

        $totalDebit = 0;
        $totalCredit = 0;
        foreach ($lines as $line) {
            $debit = $line['debit_minor'] ?? null;
            $credit = $line['credit_minor'] ?? null;
            if (! is_int($debit) || ! is_int($credit) || $debit < 0 || $credit < 0 || ($debit === 0) === ($credit === 0)) {
                throw new InvalidArgumentException('Each line needs one positive amount and one zero amount.');
            }
            if ($debit > PHP_INT_MAX - $totalDebit || $credit > PHP_INT_MAX - $totalCredit) {
                throw new InvalidArgumentException('The journal total exceeds the supported range.');
            }
            $totalDebit += $debit;
            $totalCredit += $credit;
        }

        if ($totalDebit !== $totalCredit) {
            throw new InvalidArgumentException('Journal debits and credits must balance.');
        }

        return $totalDebit;
    }
}
