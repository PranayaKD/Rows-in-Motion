CREATE TABLE departments (
    department_id INT PRIMARY KEY,
    department_name VARCHAR(50) NOT NULL,
    location VARCHAR(50) NOT NULL
);

INSERT INTO departments (department_id, department_name, location) VALUES
(10, 'ACCOUNTING', 'NEW YORK'),
(20, 'RESEARCH', 'DALLAS'),
(30, 'SALES', 'CHICAGO'),
(40, 'OPERATIONS', 'BOSTON'),
(50, 'HUMAN RESOURCES', 'NEW YORK'),
(60, 'IT', 'BENGALURU');

CREATE TABLE employees (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50) NOT NULL,
    job VARCHAR(50) NOT NULL,
    mgr_id INT NULL,
    hire_date DATE NOT NULL,
    salary DECIMAL(10,2) NOT NULL,
    commission DECIMAL(10,2) DEFAULT 0,
    department_id INT NOT NULL,
    CONSTRAINT fk_employee_department
        FOREIGN KEY (department_id)
        REFERENCES departments(department_id),
    CONSTRAINT chk_employee_salary CHECK (salary > 0),
    CONSTRAINT chk_employee_commission CHECK (commission >= 0)
);

INSERT INTO employees (emp_id, emp_name, job, mgr_id, hire_date, salary, commission, department_id) VALUES
(7369, 'SMITH', 'CLERK', 7902, '1980-12-17', 800.00, 0.00, 20),
(7499, 'ALLEN', 'SALESMAN', 7698, '1981-02-20', 1600.00, 300.00, 30),
(7521, 'WARD', 'SALESMAN', 7698, '1981-02-22', 1250.00, 500.00, 30),
(7566, 'JONES', 'MANAGER', 7839, '1981-04-02', 2975.00, 0.00, 20),
(7654, 'MARTIN', 'SALESMAN', 7698, '1981-09-28', 1250.00, 1400.00, 30),
(7698, 'BLAKE', 'MANAGER', 7839, '1981-05-01', 2850.00, 0.00, 30),
(7782, 'CLARK', 'MANAGER', 7839, '1981-06-09', 2450.00, 0.00, 10),
(7788, 'SCOTT', 'ANALYST', 7566, '1982-12-09', 3000.00, 0.00, 20),
(7839, 'KING', 'PRESIDENT', NULL, '1981-11-17', 5000.00, 0.00, 10),
(7844, 'TURNER', 'SALESMAN', 7698, '1981-09-08', 1500.00, 0.00, 30),
(7876, 'ADAMS', 'CLERK', 7788, '1983-01-12', 1100.00, 0.00, 20),
(7900, 'JAMES', 'CLERK', 7698, '1981-12-03', 950.00, 0.00, 30),
(7902, 'FORD', 'ANALYST', 7566, '1981-12-03', 3000.00, 0.00, 20),
(7934, 'MILLER', 'CLERK', 7782, '1982-01-23', 1300.00, 0.00, 10),
(8001, 'RAHUL', 'DEVELOPER', 7839, '2022-03-15', 4500.00, 0.00, 60),
(8002, 'PRIYA', 'DEVELOPER', 8001, '2022-06-20', 4000.00, 0.00, 60),
(8003, 'AMIT', 'DEVELOPER', 8001, '2023-01-10', 4000.00, 0.00, 60),
(8004, 'NEHA', 'QA ENGINEER', 8001, '2023-04-12', 3500.00, 0.00, 60),
(8005, 'ARJUN', 'HR EXECUTIVE', 7839, '2021-08-05', 3200.00, 0.00, 50),
(8006, 'SNEHA', 'HR EXECUTIVE', 8005, '2024-02-18', 2800.00, 0.00, 50),
(8007, 'VIKAS', 'SALESMAN', 7698, '2022-11-01', 1600.00, 250.00, 30),
(8008, 'ANITA', 'ANALYST', 7566, '2023-07-14', 3000.00, 0.00, 20);

CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    city VARCHAR(50) NOT NULL,
    country VARCHAR(50) NOT NULL,
    signup_date DATE NOT NULL
);

INSERT INTO customers (customer_id, customer_name, email, city, country, signup_date) VALUES
(1, 'Rahul Sharma', 'rahul@example.com', 'Bengaluru', 'India', '2024-01-10'),
(2, 'Priya Singh', 'priya@example.com', 'Mumbai', 'India', '2024-02-15'),
(3, 'Amit Kumar', 'amit@example.com', 'Delhi', 'India', '2024-03-20'),
(4, 'Neha Das', 'neha@example.com', 'Kolkata', 'India', '2024-04-05'),
(5, 'John Smith', 'john@example.com', 'New York', 'USA', '2024-05-11'),
(6, 'Sarah Wilson', 'sarah@example.com', 'London', 'UK', '2024-06-17'),
(7, 'David Brown', 'david@example.com', 'Toronto', 'Canada', '2024-07-22'),
(8, 'Ananya Rao', 'ananya@example.com', 'Hyderabad', 'India', '2024-08-01'),
(9, 'Vikram Patel', 'vikram@example.com', 'Pune', 'India', '2024-09-12'),
(10, 'Emma Jones', 'emma@example.com', 'Sydney', 'Australia', '2024-10-05');

CREATE TABLE products (
    product_id INT PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT NOT NULL
);

INSERT INTO products (product_id, product_name, category, price, stock_quantity) VALUES
(101, 'Laptop', 'Electronics', 75000.00, 20),
(102, 'Keyboard', 'Electronics', 2500.00, 50),
(103, 'Mouse', 'Electronics', 1200.00, 80),
(104, 'Monitor', 'Electronics', 18000.00, 30),
(105, 'Office Chair', 'Furniture', 12000.00, 15),
(106, 'Desk', 'Furniture', 15000.00, 10),
(107, 'Notebook', 'Stationery', 150.00, 200),
(108, 'Pen', 'Stationery', 50.00, 500),
(109, 'Backpack', 'Accessories', 2500.00, 40),
(110, 'Headphones', 'Electronics', 3500.00, 60),
(111, 'Webcam', 'Electronics', 4500.00, 25),
(112, 'USB Cable', 'Accessories', 500.00, 100);

CREATE TABLE orders (
    order_id INT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date DATE NOT NULL,
    order_status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders (order_id, customer_id, order_date, order_status) VALUES
(1001, 1, '2025-01-05', 'Delivered'),
(1002, 2, '2025-01-08', 'Delivered'),
(1003, 1, '2025-01-15', 'Shipped'),
(1004, 3, '2025-01-20', 'Delivered'),
(1005, 4, '2025-02-02', 'Cancelled'),
(1006, 5, '2025-02-10', 'Delivered'),
(1007, 6, '2025-02-18', 'Shipped'),
(1008, 2, '2025-03-01', 'Delivered'),
(1009, 7, '2025-03-12', 'Pending'),
(1010, 1, '2025-03-20', 'Delivered'),
(1011, 8, '2025-04-02', 'Delivered'),
(1012, 3, '2025-04-15', 'Shipped'),
(1013, 9, '2025-05-03', 'Delivered'),
(1014, 10, '2025-05-15', 'Delivered'),
(1015, 5, '2025-06-01', 'Pending'),
(1016, 2, '2025-06-12', 'Delivered'),
(1017, 7, '2025-06-20', 'Cancelled'),
(1018, 9, '2025-07-05', 'Delivered'),
(1019, 1, '2025-07-18', 'Delivered'),
(1020, 8, '2025-08-01', 'Shipped');

CREATE TABLE order_items (
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (order_id, product_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1001, 101, 1, 75000.00), (1001, 102, 1, 2500.00), (1001, 103, 2, 1200.00),
(1002, 104, 1, 18000.00), (1002, 102, 2, 2500.00),
(1003, 105, 1, 12000.00), (1003, 108, 5, 50.00),
(1004, 101, 1, 75000.00), (1004, 110, 1, 3500.00),
(1005, 106, 1, 15000.00),
(1006, 109, 2, 2500.00), (1006, 110, 1, 3500.00),
(1007, 103, 3, 1200.00), (1007, 108, 5, 50.00),
(1008, 107, 10, 150.00), (1008, 108, 10, 50.00),
(1009, 104, 1, 18000.00),
(1010, 101, 1, 75000.00), (1010, 104, 1, 18000.00), (1010, 102, 1, 2500.00),
(1011, 105, 2, 12000.00), (1011, 108, 10, 50.00),
(1012, 110, 2, 3500.00), (1012, 109, 1, 2500.00),
(1013, 111, 1, 4500.00), (1013, 102, 2, 2500.00),
(1014, 101, 1, 75000.00), (1014, 110, 1, 3500.00),
(1015, 106, 1, 15000.00), (1015, 105, 1, 12000.00),
(1016, 103, 5, 1200.00), (1016, 112, 3, 500.00),
(1017, 109, 1, 2500.00),
(1018, 104, 2, 18000.00), (1018, 111, 1, 4500.00),
(1019, 101, 1, 75000.00), (1019, 102, 1, 2500.00), (1019, 110, 2, 3500.00),
(1020, 107, 20, 150.00), (1020, 108, 20, 50.00);

CREATE TABLE student_courses (
    student_id INT NOT NULL,
    student_name VARCHAR(100),
    course_id INT NOT NULL,
    course_name VARCHAR(100),
    instructor_id INT,
    instructor_name VARCHAR(100),
    instructor_email VARCHAR(150),
    semester VARCHAR(20) NOT NULL,
    grade CHAR(2),
    PRIMARY KEY (student_id, course_id, semester)
);

INSERT INTO student_courses (student_id, student_name, course_id, course_name, instructor_id, instructor_name, instructor_email, semester, grade) VALUES
(1, 'Rahul', 101, 'Database Management', 501, 'Dr. Sharma', 'sharma@example.com', 'Spring 2026', 'A'),
(1, 'Rahul', 102, 'Operating Systems', 502, 'Dr. Mehta', 'mehta@example.com', 'Spring 2026', 'B+'),
(2, 'Priya', 101, 'Database Management', 501, 'Dr. Sharma', 'sharma@example.com', 'Spring 2026', 'A+'),
(2, 'Priya', 103, 'Computer Networks', 503, 'Dr. Rao', 'rao@example.com', 'Spring 2026', 'A'),
(3, 'Amit', 101, 'Database Management', 501, 'Dr. Sharma', 'sharma@example.com', 'Spring 2026', 'B'),
(3, 'Amit', 102, 'Operating Systems', 502, 'Dr. Mehta', 'mehta@example.com', 'Spring 2026', 'A'),
(4, 'Neha', 103, 'Computer Networks', 503, 'Dr. Rao', 'rao@example.com', 'Spring 2026', 'A-'),
(4, 'Neha', 104, 'Data Structures', 504, 'Dr. Kapoor', 'kapoor@example.com', 'Spring 2026', 'B+'),
(5, 'Arjun', 101, 'Database Management', 501, 'Dr. Sharma', 'sharma@example.com', 'Spring 2026', 'A'),
(5, 'Arjun', 104, 'Data Structures', 504, 'Dr. Kapoor', 'kapoor@example.com', 'Spring 2026', 'A+');

CREATE TABLE order_details_bad (
    order_id INT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    product_names VARCHAR(500),
    product_quantities VARCHAR(200),
    product_prices VARCHAR(200),
    order_date DATE NOT NULL
);

INSERT INTO order_details_bad (order_id, customer_name, customer_phone, product_names, product_quantities, product_prices, order_date) VALUES
(5001, 'Rahul Sharma', '555-0101', 'Laptop, Keyboard, Mouse', '1, 2, 1', '75000, 2500, 1200', '2026-01-10'),
(5002, 'Priya Singh', '555-0102', 'Monitor, Keyboard', '1, 1', '18000, 2500', '2026-01-12'),
(5003, 'Amit Kumar', '555-0103', 'Office Chair, Desk', '1, 1', '12000, 15000', '2026-01-15'),
(5004, 'Neha Das', '555-0104', 'Laptop, Headphones, Webcam', '1, 1, 2', '75000, 3500, 4500', '2026-01-18'),
(5005, 'Arjun Patel', '555-0105', 'Notebook, Pen', '10, 20', '150, 50', '2026-01-20');

CREATE TABLE employee_project_bad (
    emp_id INT NOT NULL,
    emp_name VARCHAR(100) NOT NULL,
    project_id INT NOT NULL,
    project_name VARCHAR(100) NOT NULL,
    department_id INT NOT NULL,
    department_name VARCHAR(100) NOT NULL,
    hours_worked INT NOT NULL,
    PRIMARY KEY (emp_id, project_id)
);

INSERT INTO employee_project_bad (emp_id, emp_name, project_id, project_name, department_id, department_name, hours_worked) VALUES
(101, 'Rahul', 1001, 'E-Commerce Platform', 10, 'IT', 120),
(101, 'Rahul', 1002, 'Mobile Application', 10, 'IT', 80),
(102, 'Priya', 1001, 'E-Commerce Platform', 10, 'IT', 100),
(102, 'Priya', 1003, 'HR Portal', 20, 'HUMAN RESOURCES', 60),
(103, 'Amit', 1001, 'E-Commerce Platform', 10, 'IT', 90),
(103, 'Amit', 1004, 'Financial Dashboard', 30, 'FINANCE', 110),
(104, 'Neha', 1003, 'HR Portal', 20, 'HUMAN RESOURCES', 75),
(105, 'Arjun', 1004, 'Financial Dashboard', 30, 'FINANCE', 95),
(105, 'Arjun', 1005, 'CRM System', 30, 'FINANCE', 70);
