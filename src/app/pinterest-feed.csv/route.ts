import { getGoodsList } from "@/entities/product/api/getGoods";
import type { Product } from "@/entities/product/model/type";
import { hasSalePrice } from "@/shared/lib/salePrice";

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://art-nexus.ru";

function absoluteUrl(value: string): string {
  return new URL(value, SITE_URL).toString();
}

function csvCell(value: string | number | undefined): string {
  const text = String(value ?? "").replace(/\r?\n|\r/g, " ");
  return `"${text.replace(/"/g, '""')}"`;
}

function price(value: number): string {
  return `${value.toFixed(2)} RUB`;
}

function isInStock(product: Product): boolean {
  const sizes = product.size ?? [];
  const colors = product.colors ?? [];

  if (sizes.length > 0) return sizes.some((item) => item.inStore === "true");
  if (colors.length > 0) return colors.some((item) => item.inStore === "true");
  return true;
}

function productRow(product: Product): string[] | null {
  const imageUrls = (product.image ?? [])
    .map((images) => images?.[0])
    .filter((image): image is string => Boolean(image))
    .map(absoluteUrl);

  // Pinterest requires an image_link for every product.
  if (imageUrls.length === 0) return null;

  const sale = hasSalePrice(product.coast, product.saleCoast);
  const description = product.description?.trim() || `Товар ${product.name} от Art Nexus.`;
  const sizes = (product.size ?? []).map((item) => item.name).filter(Boolean).join(", ");
  const colors = (product.colors ?? []).map((item) => item.colorName).filter(Boolean).join(", ");
  const hasVariants = (product.size ?? []).length > 1 || (product.colors ?? []).length > 1;

  return [
    String(product.id),
    product.name,
    description,
    absoluteUrl(`/products/${encodeURIComponent(String(product.id))}`),
    imageUrls[0],
    price(product.coast),
    isInStock(product) ? "in stock" : "out of stock",
    hasVariants ? String(product.id) : "",
    "Clothing > Women > Clothing",
    "Art Nexus",
    colors,
    sizes,
    sale ? price(product.saleCoast as number) : "",
    "new",
    imageUrls.slice(1, 11).join(", "),
  ];
}

export async function GET() {
  const products = await getGoodsList();
  const headers = [
    "id",
    "title",
    "description",
    "link",
    "image_link",
    "price",
    "availability",
    "item_group_id",
    "product_type",
    "brand",
    "colour",
    "size",
    "sale_price",
    "condition",
    "additional_image_link",
  ];

  const rows = products
    .map(productRow)
    .filter((row): row is string[] => row !== null)
    .map((row) => row.map(csvCell).join(","));

  const csv = `\uFEFF${headers.map(csvCell).join(",")}\n${rows.join("\n")}\n`;

  return new Response(csv, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "Content-Disposition": 'inline; filename="pinterest-feed.csv"',
      "Content-Type": "text/csv; charset=utf-8",
    },
  });
}
