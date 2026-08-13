<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    public function run()
    {
        // Categories
        $categories = [
            ['name' => 'Electronics',    'description' => 'Electronic devices and accessories'],
            ['name' => 'Peripherals',    'description' => 'Computer peripherals and input devices'],
            ['name' => 'Networking',     'description' => 'Networking equipment and cables'],
            ['name' => 'Office Supplies','description' => 'Office stationery and supplies'],
        ];

        foreach ($categories as $cat) {
            Category::firstOrCreate(['name' => $cat['name']], $cat);
        }

        $electronics = Category::where('name', 'Electronics')->first();
        $peripherals  = Category::where('name', 'Peripherals')->first();
        $networking   = Category::where('name', 'Networking')->first();
        $office       = Category::where('name', 'Office Supplies')->first();

        // Products
        $products = [
            [
                'category_id'   => $electronics->id,
                'sku'           => 'LPT-001',
                'name'          => 'Laptop Lenovo ThinkPad',
                'description'   => '14" business laptop, Intel Core i5, 8GB RAM, 256GB SSD',
                'price'         => 8500000,
                'stock'         => 12,
                'minimum_stock' => 5,
                'status'        => 'active',
            ],
            [
                'category_id'   => $peripherals->id,
                'sku'           => 'MOU-001',
                'name'          => 'Logitech Mouse M330',
                'description'   => 'Silent wireless mouse, USB receiver',
                'price'         => 285000,
                'stock'         => 3,
                'minimum_stock' => 10,
                'status'        => 'active',
            ],
            [
                'category_id'   => $peripherals->id,
                'sku'           => 'KEY-001',
                'name'          => 'Mechanical Keyboard TKL',
                'description'   => 'Tenkeyless mechanical keyboard, Blue switches',
                'price'         => 650000,
                'stock'         => 18,
                'minimum_stock' => 5,
                'status'        => 'active',
            ],
            [
                'category_id'   => $electronics->id,
                'sku'           => 'MON-001',
                'name'          => 'Monitor 24" FHD',
                'description'   => '24 inch Full HD IPS panel, 75Hz',
                'price'         => 2200000,
                'stock'         => 2,
                'minimum_stock' => 3,
                'status'        => 'active',
            ],
            [
                'category_id'   => $networking->id,
                'sku'           => 'RTR-001',
                'name'          => 'TP-Link Router AC1200',
                'description'   => 'Dual band WiFi router, 1200Mbps',
                'price'         => 450000,
                'stock'         => 8,
                'minimum_stock' => 5,
                'status'        => 'active',
            ],
            [
                'category_id'   => $office->id,
                'sku'           => 'PNR-001',
                'name'          => 'Printer Epson L3150',
                'description'   => 'All-in-one ink tank printer, WiFi',
                'price'         => 1850000,
                'stock'         => 4,
                'minimum_stock' => 2,
                'status'        => 'active',
            ],
        ];

        foreach ($products as $prod) {
            $existing = Product::where('sku', $prod['sku'])->first();
            if (!$existing) {
                $product = Product::create($prod);

                // Initial stock movement
                StockMovement::create([
                    'product_id'     => $product->id,
                    'type'           => 'IN',
                    'quantity'       => $product->stock,
                    'reference_type' => 'Initial',
                    'reference_id'   => null,
                    'notes'          => 'Initial stock from seeder',
                ]);
            }
        }
    }
}
