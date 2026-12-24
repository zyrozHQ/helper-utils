# HelperUtils — Architecture

HelperUtils v1 is a static website that installs as an app and works fully offline. There is no backend. Parts marked "planned" are in the v1 backlog and not built yet.

## System context

```mermaid
flowchart LR
  user["Developer"]
  search["Search engine"]
  app["HelperUtils website and installed app"]
  user -->|"uses tools"| app
  user -->|"looks for a tool"| search
  search -->|"links to a tool page"| app
```

Individual developers are the only users. The app calls no external system. Search engines only read the public tool pages.

## Components

```mermaid
flowchart TB
  subgraph web["apps/web"]
    workbench["Workbench at / (planned)"]
    pages["Tool pages at /tool-id (planned)"]
    sw["Service worker (planned)"]
  end
  core["packages/core: tool types and registry; search and paste detection planned"]
  tools["packages/tools: one manifest and one plugin per tool"]
  store[("IndexedDB on the device (planned)")]
  workbench --> core
  pages --> core
  workbench --> tools
  pages --> tools
  tools --> core
  workbench --> store
```

The workbench and the tool pages use the same engine and tools, so they behave the same. `core` and `tools` import no React, DOM or Node code. `packages/config` holds development presets only.

## Deployment

```mermaid
flowchart LR
  repo["GitHub repository"] -->|"pull request"| ci["GitHub Actions: checks and tests"]
  repo -->|"merge to main"| vercel["Vercel: build and CDN"]
  vercel -->|"static files"| browser["Browser or installed app"]
```

Vercel serves static files only. The GitHub repository and the Vercel project are not set up yet.

## Data flow

```mermaid
flowchart LR
  cdn["Vercel CDN"]
  subgraph device["Trust boundary: the user's device"]
    input["Tool input (may hold secrets)"]
    run["Tool plugin"]
    result["Result (may hold secrets)"]
    history[("History, pins and session")]
    input --> run --> result
    input -->|"not for tools that handle secrets, by default"| history
  end
  cdn -->|"app files only"| device
```

Only app files cross the boundary, and only inwards. Tool input, results, searches and history never leave the device. The JWT decoder and password generator are left out of history by default, and users can clear history.
