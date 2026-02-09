# Chemical Catalog Website Blueprint (Laravel + Multilingual + Inquiry Cart)

## Goals
- Support ~10,000 products, multiple PDFs (MSDS/COA), and frequent catalog updates.
- Provide a backend admin interface for categories, products, documents, and static pages.
- Offer multilingual content (e.g., English + Hindi or other languages).
- Include quotation/inquiry cart (request‑for‑quote workflow).

## Recommended Stack
- **Backend**: Laravel 10+ (PHP 8.2+)
- **Admin**: Filament Admin Panel
- **DB**: MySQL 8+ (or MariaDB 10.6+)
- **Storage**: S3‑compatible object storage (AWS S3, DigitalOcean Spaces, or MinIO)
- **Search**: Meilisearch (fast filters + full‑text)
- **Frontend**: Laravel Blade + Tailwind (or Inertia + Vue)
- **Queue/Cache**: Redis
- **PDF handling**: Direct upload to object storage with signed URLs

---

## Database Schema (Core)

### 1) Languages
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| code | varchar(10) | `en`, `hi`, `de` |
| name | varchar(100) | Display name |
| is_default | boolean | default language |

### 2) Categories
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| parent_id | bigint | nullable, self‑ref for nested categories |
| slug | varchar(255) | URL slug |
| is_active | boolean | |
| sort_order | int | |

### 3) Category Translations
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| category_id | bigint | FK -> categories |
| language_id | bigint | FK -> languages |
| name | varchar(255) | localized |
| description | text | localized |
| seo_title | varchar(255) | |
| seo_description | text | |

### 4) Products
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| category_id | bigint | FK -> categories |
| sku | varchar(100) | unique |
| cas_no | varchar(100) | |
| grade | varchar(100) | e.g. AR, LR |
| formula | varchar(255) | chemical formula |
| molecular_weight | varchar(100) | |
| packing | varchar(255) | sizes/packaging |
| is_active | boolean | |

### 5) Product Translations
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| product_id | bigint | FK -> products |
| language_id | bigint | FK -> languages |
| name | varchar(255) | localized |
| description | text | localized |
| usage | text | localized |
| specifications | longtext | localized (HTML) |
| seo_title | varchar(255) | |
| seo_description | text | |

### 6) Product Documents
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| product_id | bigint | FK -> products |
| type | enum | `msds`, `coa`, `datasheet` |
| file_path | varchar(500) | storage path |
| original_name | varchar(255) | |
| language_id | bigint | nullable (if localized PDF) |
| is_active | boolean | |

### 7) Static Pages
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| slug | varchar(255) | e.g., `about-us` |
| is_active | boolean | |
| layout_key | varchar(100) | optional template/layout identifier |
| content_schema | json | optional schema for segments/blocks |

### 8) Page Translations
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| page_id | bigint | FK -> pages |
| language_id | bigint | FK -> languages |
| title | varchar(255) | localized |
| body | longtext | localized (HTML) |
| blocks | longtext | serialized JSON for modular sections/segments |
| seo_title | varchar(255) | |
| seo_description | text | |

### 9) Inquiries (Quotation Cart)
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| name | varchar(255) | |
| email | varchar(255) | |
| phone | varchar(50) | |
| company | varchar(255) | |
| message | text | |
| status | enum | `new`, `processing`, `closed` |

### 10) Inquiry Items
| Field | Type | Notes |
| --- | --- | --- |
| id | bigint | PK |
| inquiry_id | bigint | FK -> inquiries |
| product_id | bigint | FK -> products |
| quantity | varchar(100) | freeform |
| packaging | varchar(255) | requested pack |

---

## Admin Panel Layout (Filament)

### Content Management
- **Categories**: create, edit, reorder, activate/deactivate
- **Products**: full CRUD, assign to category, manage specs, pack sizes
- **Documents**: upload MSDS/COA/datasheets, attach to product
- **Static Pages**: WYSIWYG editor with SEO fields
- **Languages**: add new language, set default
- **Imports**: upload CSV/Excel in a standard template to add/update categories, products, and documents

### Inquiry Management
- **Inquiries**: list, view, status change
- **Inquiry Items**: read‑only per inquiry

### Tools & Utilities
- Import products via CSV/Excel
- Bulk update category assignment
- Audit log for changes

---

## Backend Import File Format (CSV/Excel)

### Category Import
Required columns:
- `category_slug` (string, unique)
- `language_code` (string, e.g., `en`, `hi`)
- `name`

Optional columns:
- `parent_slug`
- `description`
- `seo_title`
- `seo_description`
- `is_active` (`1`/`0`)
- `sort_order`

Example:
```csv
category_slug,language_code,name,parent_slug,description,is_active,sort_order
laboratory-chemicals,en,Laboratory Chemicals,,General lab chemicals,1,10
aas-standard-solutions,en,AAS Standard Solutions,laboratory-chemicals,Standards for AAS,1,20
```

### Product Import
Required columns:
- `sku` (string, unique)
- `category_slug`
- `language_code`
- `name`

Optional columns:
- `cas_no`
- `grade`
- `formula`
- `molecular_weight`
- `packing`
- `description`
- `usage`
- `specifications`
- `is_active` (`1`/`0`)

Example:
```csv
sku,category_slug,language_code,name,cas_no,grade,formula,molecular_weight,packing,is_active
A200H,aas-standard-solutions,en,ALUMINIUM AAS STANDARD SOLUTION,,AR,Al,26.98,500 ml,1
```

### Document Import (Optional)
Required columns:
- `sku` (to match product)
- `type` (`msds`, `coa`, `datasheet`)
- `file_url` (pre‑uploaded file URL)

Optional columns:
- `language_code`
- `original_name`
- `is_active` (`1`/`0`)

Example:
```csv
sku,type,file_url,language_code,original_name,is_active
A200H,msds,https://cdn.example.com/docs/A200H-msds.pdf,en,A200H-MSDS.pdf,1
```

Notes:
- For large uploads, recommend a two‑step flow: upload files to storage first, then import metadata via CSV/Excel.
- If `language_code` is omitted on documents, default language is used.

---

## API + Frontend Page Structure

### Public Routes
- **Home**: `/`
- **Category Listing**: `/laboratory-chemicals` (or `/categories`)
- **Category Detail**: `/laboratory-chemicals/{category-slug}`
- **Product Detail**: `/{category-slug}/{product-slug}`
- **Static Pages**: `/about-us`, `/contact`, `/certifications`, etc.
- **Downloads**: `/downloads` (optional for grouped PDFs)

### Inquiry Cart
- **Add to Inquiry**: `POST /inquiry/items`
- **View Inquiry**: `GET /inquiry`
- **Submit Inquiry**: `POST /inquiry/submit`

### Multilingual Support
- Language switcher in header (stores language in session / cookie)
- URLs can be either:
  - `/en/products/...` and `/hi/products/...`, or
  - same URL with language stored in session

---

## Hosting Architecture

### Production
- **App Server**: 2–4 vCPUs, 4–8 GB RAM
- **Database**: Managed MySQL (DigitalOcean/PlanetScale/AWS RDS)
- **Storage**: S3 or compatible (PDFs)
- **Search**: Meilisearch instance (optional)
- **Queue + Cache**: Redis
- **Web Server**: Nginx + PHP‑FPM
- **SSL**: Let’s Encrypt

### Scaling
- Use object storage for all PDFs
- Use Redis + queue workers for async processing
- Add a CDN (Cloudflare) for images & PDFs

---

## Implementation Roadmap

1. **Schema & Models**
   - Set up migrations and Eloquent models for all entities.

2. **Admin Panel**
   - Filament resources for categories, products, pages, documents, inquiries.

3. **Frontend Pages**
   - Category listing + detail with filters
   - Product detail with PDF downloads

4. **Inquiry Workflow**
   - Cart session → inquiry submission
   - Email notification + admin tracking

5. **Multilingual**
   - Add translation tables and language switcher

6. **Search + Filtering**
   - Index products in Meilisearch

---

## Optional Enhancements
- **Regulatory Compliance**: store compliance certifications per product
- **Custom Price Request**: allow quantity‑based pricing
- **User Accounts**: save inquiry history
- **Product Compare**: compare specs
- **Bulk PDF downloads**: for distributors
