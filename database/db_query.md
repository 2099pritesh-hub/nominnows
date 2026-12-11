
INSERT INTO roles (name, is_active)
VALUES
    ('company', true),
    ('agency', true),
    ('admin', true);



INSERT INTO tech_stacks (tech_name, is_active)
VALUES
    -- Frontend
    ('React', true),
    ('Next.js', true),
    ('Vue.js', true),
    ('Nuxt.js', true),
    ('Angular', true),
    ('Svelte', true),
    ('HTML/CSS', true),
    ('Tailwind CSS', true),
    ('Bootstrap', true),

    -- Backend
    ('Node.js', true),
    ('Express.js', true),
    ('NestJS', true),
    ('Django', true),
    ('FastAPI', true),
    ('Flask', true),
    ('Spring Boot', true),
    ('Laravel', true),
    ('Ruby on Rails', true),
    ('ASP.NET Core', true),
    ('Go (Golang)', true),

    -- Mobile
    ('React Native', true),
    ('Flutter', true),
    ('Swift (iOS)', true),
    ('Kotlin (Android)', true),
    ('Ionic', true),

    -- Databases
    ('PostgreSQL', true),
    ('MySQL', true),
    ('MongoDB', true),
    ('Redis', true),
    ('SQLite', true),
    ('Firebase', true),
    ('Supabase', true),

    -- DevOps / Cloud
    ('AWS', true),
    ('Google Cloud Platform', true),
    ('Microsoft Azure', true),
    ('Docker', true),
    ('Kubernetes', true),
    ('CI/CD (GitHub Actions)', true),
    ('Nginx', true),

    -- Messaging / Streaming
    ('Kafka', true),
    ('RabbitMQ', true),

    -- Languages
    ('Python', true),
    ('JavaScript', true),
    ('TypeScript', true),
    ('Java', true),
    ('PHP', true),
    ('C#', true),
    ('Ruby', true),

    -- AI/ML
    ('TensorFlow', true),
    ('PyTorch', true),
    ('OpenAI API', true),
    ('LangChain', true)

ON CONFLICT (tech_name) DO NOTHING;