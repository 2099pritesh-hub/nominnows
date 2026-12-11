from typing import Dict, Any, Type, List, Optional
from sqlalchemy.orm import Session, Query
from sqlalchemy import cast, or_, and_
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import aliased

def apply_filters(
    db: Session,
    model: Type,
    query: Optional[Query] = None,
    filters: Optional[Dict[str, Any]] = None,
    search_fields: Optional[List[str]] = None,
    aliased_models: Optional[Dict[str, aliased]] = None
) -> Query:
    """
    Apply flexible filters to any SQLAlchemy model query.
    Supports text search, exact match, range filters, JSONB filtering,
    and filters on joined/aliased models.

    Args:
        db: SQLAlchemy session
        model: SQLAlchemy model class
        query: Optional query (if not provided, uses db.query(model))
        filters: Dictionary of query params or API filters
        search_fields: Fields on the model to apply 'search' on (using ILIKE)
        aliased_models: Optional mapping for joined models to filter on (e.g., created_user)

    Returns:
        SQLAlchemy Query object with filters applied
    """
    filters = filters or {}
    query = query or db.query(model)

    # 1. 🔍 Search filter (multi-field ILIKE on base model)
    if filters.get("search") and search_fields:
        search_clauses = [
            getattr(model, field).ilike(f"%{filters['search']}%")
            for field in search_fields if hasattr(model, field)
        ]
        if search_clauses:
            query = query.filter(or_(*search_clauses))

    # 2. ✅ Kanban-specific filters: Combine status, assignee, priority, and column_id
    kanban_fields = ['assignee', 'priority', 'column_id', 'status']
    for field in kanban_fields:
        if field in filters and filters[field] is not None and hasattr(model, field):
            value = filters[field]
            if isinstance(value, list):
                # For filters that can have multiple values (e.g., multiple assignees)
                query = query.filter(getattr(model, field).in_(value))
            else:
                # For single-value filters
                query = query.filter(getattr(model, field) == value)

    # 3. ⏳ Range filters (for budget, created_at, etc.)
    range_filters = {
        'min_budget': ('min_budget', 'max_budget'),
        'max_budget': ('min_budget', 'max_budget'),
        'created_at': ('created_after', 'created_before'),
        'updated_at': ('updated_after', 'updated_before'),
    }
    for field, (min_key, max_key) in range_filters.items():
        if hasattr(model, field):
            if min_key in filters and filters[min_key] is not None:
                query = query.filter(getattr(model, field) >= filters[min_key])
            if max_key in filters and filters[max_key] is not None:
                query = query.filter(getattr(model, field) <= filters[max_key])

    # 4. 🧠 JSONB filter (e.g., tech_stack)
    if 'tech_stack' in filters and hasattr(model, 'tech_stack'):
        tech_stack_filter = filters['tech_stack']
        if isinstance(tech_stack_filter, list):
            for tech in tech_stack_filter:
                query = query.filter(cast(model.tech_stack, JSONB).contains([tech]))
        else:
            query = query.filter(cast(model.tech_stack, JSONB).contains([tech_stack_filter]))

    # 5. 📅 Date field filters (e.g., timeline)
    date_fields = ['timeline', 'start_date', 'end_date']
    for field in date_fields:
        after_key = f"{field}_after"
        before_key = f"{field}_before"
        if hasattr(model, field):
            if after_key in filters and filters[after_key] is not None:
                query = query.filter(getattr(model, field) >= filters[after_key])
            if before_key in filters and filters[before_key] is not None:
                query = query.filter(getattr(model, field) <= filters[before_key])

    # 6. 🔁 Aliased model filters (joined user filters)
    if aliased_models:
        for alias_name, aliased_model_instance in aliased_models.items():
            if alias_name == "created_user":
                if "created_by_name" in filters:
                    query = query.filter(aliased_model_instance.user_name.ilike(f"%{filters['created_by_name']}%"))
                if "created_by_email" in filters:
                    query = query.filter(aliased_model_instance.email.ilike(f"%{filters['created_by_email']}%"))
            elif alias_name == "updated_user":
                if "updated_by_name" in filters:
                    query = query.filter(aliased_model_instance.user_name.ilike(f"%{filters['updated_by_name']}%"))
                if "updated_by_email" in filters:
                    query = query.filter(aliased_model_instance.email.ilike(f"%{filters['updated_by_email']}%"))

    return query