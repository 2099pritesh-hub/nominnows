select project_id, status from proposals where project_id = 7;





SELECT  COUNT(*) AS proposal_count
FROM proposals
GROUP BY project_id;


select * from agencies;

select * from subscriptions;

select * from subscription_history;


alter table agencies drop column subscription_plan;


ALTER TABLE subscriptions
ADD COLUMN agency_id INTEGER UNIQUE NOT NULL,
ADD CONSTRAINT fk_agency
    FOREIGN KEY (agency_id)
    REFERENCES agencies (id)
    ON DELETE CASCADE;



ALTER TABLE subscriptions
ADD COLUMN session_id INTEGER DEFAULT NULL;

ALTER TABLE subscriptions
rename COLUMN price_cents to amount ;


ALTER TABLE subscriptions
ALTER COLUMN session_id TYPE VARCHAR(255);

ALTER TABLE subscriptions
rename COLUMN price_cents to amount ;



ALTER TABLE subscriptions
ADD COLUMN start_date TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN end_date TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '28 days'),
ADD COLUMN is_active BOOLEAN DEFAULT TRUE,
ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN updated_at TIMESTAMPTZ;



ALTER TABLE subscriptions
ADD COLUMN price_cents INTEGER NOT NULL DEFAULT 0;



alter table subscriptions 

select * from subscription_history;

select * from agencies;



select * from subscriptions;

select * from subscription_history;


ALTER TABLE subscriptions
DROP CONSTRAINT subscriptions_agency_id_key;


ALTER TABLE subscriptions
ALTER COLUMN amount TYPE NUMERIC(10,2);


ALTER TABLE subscription_history
ALTER COLUMN amount TYPE NUMERIC(10,2);

select * from agencies;



ALTER TABLE subscription_history
ADD COLUMN subscription_id INTEGER;

ALTER TABLE subscription_history
ADD CONSTRAINT fk_subscription
FOREIGN KEY (subscription_id)
REFERENCES subscriptions (id)
ON DELETE CASCADE;




select * from proposals where project_id = 4;

select * from notifications order by id desc;

SELECT created_by, COUNT(*) AS agency_proposal_count
FROM proposals
WHERE created_by = 5
GROUP BY created_by;


SELECT 
    created_by,
    EXTRACT(YEAR FROM created_at) AS year,
    EXTRACT(MONTH FROM created_at) AS month,
    COUNT(*) AS agency_proposal_count
FROM proposals
WHERE created_by = 5
GROUP BY created_by, year, month
ORDER BY year DESC, month DESC;













select * from projects order by id desc;


truncate table projects CASCADE;
truncate table notifications CASCADE;
truncate table milestones CASCADE;
truncate table proposals CASCADE;
truncate table subscription_history CASCADE;
truncate table subscriptions CASCADE;
truncate table messages CASCADE;
truncate table kanban_columns CASCADE;
truncate table tasks CASCADE;



select * from payments;

select project_id, count(*) as proposal_count from proposals
group by project_id;


select * from sidebar_items;

select * from submenu_items;
