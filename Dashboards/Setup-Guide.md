# Grafana Setup Guide

## Experimental 

This guide explains how to set up Grafana to visualize metrics from InfluxDB.

## 1. Connect Grafana to InfluxDB

- Open Grafana → Settings → Data Sources → Add New
- Select **InfluxDB**
- Use the following:
  - **URL**: `http://influxdb:8086`
  - **Database**: `stream_metrics`
  - **Token / Auth**: Add as provided by Infra team
  - **Org**: `vision-department`
  - **Bucket**: Depends on the platform (e.g., `stream_metrics`)

## 2. Import Dashboards

- Go to Dashboards → Import
- Upload `.json` files from the `dashboards/` folder
- Select the correct data source
- Click **Import**

## 3. Notes

- We use InfluxDB v2.x
- Dashboards currently cover: stream delay, AI accuracy, system health
- All `.json` files are version-controlled in `dashboards/`

## This guide will be updated as we integrate more platforms and customize dashboard views.
