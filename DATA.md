# Rows in Motion — Seed Database Specification

Inventory of all table definitions and data files found in `D:\sql queries`. No raw source files are copied into the repository.

---

## Files in `D:\sql queries`

| File | Contents | Status |
|---|---|---|
| `sql_practise.sql` | Full DDL + `INSERT` seed data for `sql_interview_db` (9 tables) | Complete (commented out) |
| `tabels.sql` | Schema outline and relationship diagram for `sql_interview_db` | Matches `sql_practise.sql` |
| `employee.csv` | `DESCRIBE` output (12 columns) for a separate `companydb.employees` table | Schema only, no rows |
| `practise.sql` | DDL + 50 `INSERT` rows for `projectdb.customers` | Complete (commented out) |
| `d1.sql` | Practice `SELECT`/`DISTINCT` queries for `companydb.employees` & `departments` | Queries only |
| `distinct.sql` | `DISTINCT` practice queries for `projectdb.customers` | Queries only |
| `expression.sql` | `CONCAT` practice queries for `projectdb.customers` | Queries only |
| `expression and basic.sql` | Queries for classic Oracle `emp`/`dept` (`sal`, `comm`, `mgr`, `deptno`) | Queries only, no DDL/rows |
| `select_practise.sql` | 75 basic `SELECT`/`DISTINCT`/alias/expression prompts for `sql_interview_db` | Queries/prompts only |
| `employee_queries_output.txt` | Empty file (0 bytes) | Empty |
| `WhatsApp Image *.jpg` (8 files) | Images not parsed in Phase 0 | Unread |

---

## Primary Seed Schema: `sql_interview_db` (from `sql_practise.sql`)

### 1. `departments` (6 rows)
| Column | Type | Key / Constraints |
|---|---|---|
| `department_id` | `INT` | `PRIMARY KEY` |
| `department_name` | `VARCHAR(50)` | `NOT NULL` |
| `location` | `VARCHAR(50)` | `NOT NULL` |

### 2. `employees` (22 rows)
| Column | Type | Key / Constraints |
|---|---|---|
| `emp_id` | `INT` | `PRIMARY KEY` |
| `emp_name` | `VARCHAR(50)` | `NOT NULL` |
| `job` | `VARCHAR(50)` | `NOT NULL` |
| `mgr_id` | `INT` | `NULL`, `FK -> employees(emp_id) ON DELETE SET NULL` |
| `hire_date` | `DATE` | `NOT NULL` |
| `salary` | `DECIMAL(10,2)` | `NOT NULL`, `CHECK (salary > 0)` |
| `commission` | `DECIMAL(10,2)` | `DEFAULT 0`, `CHECK (commission >= 0)` |
| `department_id` | `INT` | `NOT NULL`, `FK -> departments(department_id)` |

*Note:* The 22 rows include the classic 14 `EMP` rows (7369–7934) plus 8 added rows (8001–8008) across HR and IT.

### 3. `customers` (10 rows)
| Column | Type | Key / Constraints |
|---|---|---|
| `customer_id` | `INT` | `PRIMARY KEY` |
| `customer_name` | `VARCHAR(100)` | `NOT NULL` |
| `email` | `VARCHAR(150)` | `UNIQUE NOT NULL`, `CHECK (email LIKE '%@%')` |
| `city` | `VARCHAR(50)` | `NOT NULL` |
| `country` | `VARCHAR(50)` | `NOT NULL` |
| `signup_date` | `DATE` | `NOT NULL` |

### 4. `products` (12 rows)
| Column | Type | Key / Constraints |
|---|---|---|
| `product_id` | `INT` | `PRIMARY KEY` |
| `product_name` | `VARCHAR(100)` | `NOT NULL` |
| `category` | `VARCHAR(50)` | `NOT NULL` |
| `price` | `DECIMAL(10,2)` | `NOT NULL`, `CHECK (price > 0)` |
| `stock_quantity` | `INT` | `NOT NULL`, `CHECK (stock_quantity >= 0)` |

### 5. `orders` (20 rows)
| Column | Type | Key / Constraints |
|---|---|---|
| `order_id` | `INT` | `PRIMARY KEY` |
| `customer_id` | `INT` | `NOT NULL`, `FK -> customers(customer_id)` |
| `order_date` | `DATE` | `NOT NULL` |
| `order_status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'Pending'`, `CHECK (order_status IN ('Pending','Shipped','Delivered','Cancelled'))` |

### 6. `order_items` (40 rows)
| Column | Type | Key / Constraints |
|---|---|---|
| `order_id` | `INT` | `PK (order_id, product_id)`, `FK -> orders(order_id)` |
| `product_id` | `INT` | `PK (order_id, product_id)`, `FK -> products(product_id)` |
| `quantity` | `INT` | `NOT NULL`, `CHECK (quantity > 0)` |
| `unit_price` | `DECIMAL(10,2)` | `NOT NULL`, `CHECK (unit_price > 0)` |

*Note:* 40 rows exceeds the visualiser's 30-row cap per table; the visualiser should show up to 30 rows or a clear truncation indicator when querying `order_items` directly.

### 7. `student_courses` (10 rows — unnormalised teaching table)
| Column | Type | Key / Constraints |
|---|---|---|
| `student_id` | `INT` | *(no PK defined)* |
| `student_name` | `VARCHAR(100)` | |
| `course_id` | `INT` | |
| `course_name` | `VARCHAR(100)` | |
| `instructor_id` | `INT` | |
| `instructor_name` | `VARCHAR(100)` | |
| `instructor_email` | `VARCHAR(150)` | |
| `semester` | `VARCHAR(20)` | |
| `grade` | `CHAR(2)` | |

### 8. `order_details_bad` (5 rows — 1NF violation teaching table)
| Column | Type | Key / Constraints |
|---|---|---|
| `order_id` | `INT` | `PRIMARY KEY` |
| `customer_name` | `VARCHAR(100)` | `NOT NULL` |
| `customer_phone` | `VARCHAR(20)` | |
| `product_names` | `VARCHAR(500)` | Comma-separated list |
| `product_quantities` | `VARCHAR(200)` | Comma-separated list |
| `product_prices` | `VARCHAR(200)` | Comma-separated list |
| `order_date` | `DATE` | `NOT NULL` |

### 9. `employee_project_bad` (9 rows — 2NF/3NF violation teaching table)
| Column | Type | Key / Constraints |
|---|---|---|
| `emp_id` | `INT` | `PK (emp_id, project_id)` |
| `emp_name` | `VARCHAR(100)` | `NOT NULL` |
| `project_id` | `INT` | `PK (emp_id, project_id)` |
| `project_name` | `VARCHAR(100)` | `NOT NULL` |
| `department_id` | `INT` | `NOT NULL` |
| `department_name` | `VARCHAR(100)` | `NOT NULL` |
| `hours_worked` | `INT` | `NOT NULL` |

---

## Relationships (`sql_interview_db`)
- `employees.department_id` → `departments.department_id`
- `employees.mgr_id` → `employees.emp_id` (self-referencing, nullable)
- `orders.customer_id` → `customers.customer_id`
- `order_items.order_id` → `orders.order_id`
- `order_items.product_id` → `products.product_id`

---

## Personal Data Check
- Names, emails (`@gmail.com`, `@college.com`), and phone numbers (`9876543210`–`9876543259`) in `sql_practise.sql` and `practise.sql` appear to be invented placeholder values, though we should replace `@gmail.com` with `@example.com` and phones with clearly synthetic `555-01xx` style numbers in the final seed SQL.

---

## Missing Items / Decisions Needed Before Phase 1
1. **Primary seed choice**: Confirm we should use `sql_interview_db` (`sql_practise.sql`) as the single pre-built database.
2. **Row count cap for `order_items`**: `order_items` has 40 rows (visualiser max is 30 rows per table). Confirm whether to keep all 40 rows (and truncate in the visualiser) or trim to 25–30 rows.
3. **`student_courses` primary key**: `student_courses` has no `PRIMARY KEY` in `sql_practise.sql`. Confirm whether to add `PRIMARY KEY (student_id, course_id, semester)` so the visualiser can track rows by PK.
4. **Additional tables**: Do you want `projectdb.customers` (50 rows, has `NULL` in `last_name` and `phone`) merged or kept separate, or should `sql_interview_db` remain self-contained?
5. **Unreadable PDFs**: Confirm whether to skip the 4 image-only PDFs or OCR them.
