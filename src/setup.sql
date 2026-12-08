
-- ========================================
-- CSE 340 W02: Database Retrieval
-- Database initialization script
-- ========================================

-- ========================================
-- Organization Table
-- ========================================
CREATE TABLE organization (
    organization_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    logo_filename VARCHAR(255) NOT NULL
);

-- ========================================
-- Project Table
-- ========================================
CREATE TABLE project (
    project_id SERIAL PRIMARY KEY,
    organization_id INTEGER NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    date DATE,
    FOREIGN KEY (organization_id)
        REFERENCES organization(organization_id)
);

-- ========================================
-- Category Table
-- ========================================
CREATE TABLE category (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE
);

-- ========================================
-- Project-Category Junction Table
-- ========================================
CREATE TABLE project_category (
    project_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    PRIMARY KEY (project_id, category_id),
    FOREIGN KEY (project_id)
        REFERENCES project(project_id),
    FOREIGN KEY (category_id)
        REFERENCES category(category_id)
);

-- ========================================
-- Insert Sample Organization Data
-- ========================================
INSERT INTO organization (
    name,
    description,
    contact_email,
    logo_filename
)
VALUES
(
    'BrightFuture Builders',
    'A nonprofit focused on improving community infrastructure through sustainable construction projects.',
    'info@brightfuturebuilders.org',
    'brightfuture-logo.png'
),
(
    'GreenHarvest Growers',
    'An urban farming collective promoting food sustainability and education in local neighborhoods.',
    'contact@greenharvest.org',
    'greenharvest-logo.png'
),
(
    'UnityServe Volunteers',
    'A volunteer coordination group supporting local charities and service initiatives.',
    'hello@unityserve.org',
    'unityserve-logo.png'
);

-- ========================================
-- Insert Sample Project Data
-- ========================================
-- Locations and dates are illustrative sample data.
INSERT INTO project (
    organization_id,
    name,
    description,
    location,
    date
)
VALUES
(
    (SELECT organization_id FROM organization
     WHERE name = 'BrightFuture Builders'),
    'Community Housing Renovation',
    'Renovating homes and community facilities for families in need.',
    'Abuja, Nigeria',
    '2026-11-20'
),
(
    (SELECT organization_id FROM organization
     WHERE name = 'GreenHarvest Growers'),
    'Urban Community Garden',
    'Creating sustainable gardens and teaching urban farming skills.',
    'Calabar, Nigeria',
    '2026-11-25'
),
(
    (SELECT organization_id FROM organization
     WHERE name = 'UnityServe Volunteers'),
    'Community Food Drive',
    'Collecting and distributing food supplies to vulnerable families.',
    'Lagos, Nigeria',
    '2026-12-05'
);

-- ========================================
-- Insert Sample Category Data
-- ========================================
INSERT INTO category (name)
VALUES
    ('Community Development'),
    ('Environmental Sustainability'),
    ('Food Assistance');

-- ========================================
-- Associate Projects with Categories
-- ========================================
INSERT INTO project_category (
    project_id,
    category_id
)
VALUES
(
    (SELECT project_id FROM project
     WHERE name = 'Community Housing Renovation'),
    (SELECT category_id FROM category
     WHERE name = 'Community Development')
),
(
    (SELECT project_id FROM project
     WHERE name = 'Urban Community Garden'),
    (SELECT category_id FROM category
     WHERE name = 'Environmental Sustainability')
),
(
    (SELECT project_id FROM project
     WHERE name = 'Community Food Drive'),
    (SELECT category_id FROM category
     WHERE name = 'Food Assistance')
);

-- ========================================
-- CSE 340 W05: Authentication and Authorization
-- ========================================

-- ========================================
-- Roles Table
-- ========================================
CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_description TEXT
);

-- ========================================
-- Insert Default Roles
-- ========================================
INSERT INTO roles (role_name, role_description)
VALUES
    ('user', 'Standard user with basic access'),
    ('admin', 'Administrator with full system access');

-- ========================================
-- Users Table
-- ========================================
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(role_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ========================================
-- CSE 340 W06: Project Volunteers
-- ========================================

CREATE TABLE project_volunteers (
    user_id INTEGER NOT NULL,
    project_id INTEGER NOT NULL,
    signup_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, project_id),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (project_id)
        REFERENCES project(project_id)
        ON DELETE CASCADE
);
