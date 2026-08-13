<?php

namespace Database\Seeders;

use App\Models\Customer;
use Illuminate\Database\Seeder;

class CustomerSeeder extends Seeder
{
    public function run()
    {
        $customers = [
            [
                'code'    => 'CUST-001',
                'name'    => 'PT ABC Indonesia',
                'email'   => 'purchasing@abc-indonesia.co.id',
                'phone'   => '021-5550001',
                'address' => 'Jl. Sudirman No. 88, Jakarta Pusat, 10220',
            ],
            [
                'code'    => 'CUST-002',
                'name'    => 'CV Maju Bersama',
                'email'   => 'order@majubersama.com',
                'phone'   => '022-5550002',
                'address' => 'Jl. Braga No. 12, Bandung, 40111',
            ],
            [
                'code'    => 'CUST-003',
                'name'    => 'PT Teknologi Nusantara',
                'email'   => 'admin@teknus.id',
                'phone'   => '031-5550003',
                'address' => 'Jl. Pemuda No. 33, Surabaya, 60271',
            ],
            [
                'code'    => 'CUST-004',
                'name'    => 'Toko Elektronik Jaya',
                'email'   => null,
                'phone'   => '0812-9990004',
                'address' => 'Jl. Pasar Baru No. 5, Jakarta Pusat',
            ],
        ];

        foreach ($customers as $c) {
            Customer::firstOrCreate(['code' => $c['code']], $c);
        }
    }
}
