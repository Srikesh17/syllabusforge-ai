# AI Usage & Estimated Cost Tracking

`ai_usage_records` logs per-request `input_tokens`, `output_tokens`, `total_tokens`, `latency_ms`, and `operation_type` (`generation`, `audit`, `regeneration`, `evaluation`) deduplicated by `request_id`.

Estimated costs are computed only when an active `model_pricing_versions` row exists for the model; missing pricing leaves `estimated_cost = NULL` rather than fabricating monetary values.
