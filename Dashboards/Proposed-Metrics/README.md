# Proposed Metrics

This folder stores brainstormed or draft metric definitions before they're finalized.

Metrics may include:
- Raw ideas
- Pending approval
- Notes from meetings with system owners

After approval, metrics will be moved to `metrics/`.



## Copy This Template To Brainstorm Some Metrics Ideas

# Metric Definition Template

## Metric Name
e.g., dropped_frames, frame_delay

## Component
e.g., Stream Platform, AI Module

## Category
Performance / Accuracy / Delay / Health / Availability

## Purpose
Why this metric matters. What it helps detect or improve.

## Definition
Explain how it's calculated or where it comes from.

## Tags
Metadata for filtering. e.g., camera_id, stream_node, zone

## Unit
ms / % / frames / count / boolean

## Frequency
Real-time / 30s / every minute / hourly

## Source
InfluxDB / Logs / PostgreSQL / API

## Storage
InfluxDB / PostgreSQL / Files

## Owner
Responsible team or person

## Alert Rules (if any)
Define thresholds or failure conditions
