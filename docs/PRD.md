# Product Requirements Document (PRD)

## Project: PipelineFlow (Distributed ML Training & Pipeline Registry)

---

## 1. Executive Summary & Objective

**PipelineFlow** is an open-source, light-weight, high-performance ML experiment tracking system and pipeline registry designed for Machine Learning and Platform Engineers. The platform provides a unified ecosystem consisting of a Python client SDK, an event-driven ingestion backend, a highly flexible document-oriented storage engine, and a real-time reactive UI.

The core objective is to give engineers absolute visibility into multi-stage model training lifecycles, eliminate relational database migration overhead when schemas change across distinct training frameworks, and handle high-throughput telemetry streams natively.

---

## 2. Core Use Cases & User Stories

### Use Case 1: Live Telemetry Ingestion During Model Training

* **User Story:** As an ML Engineer, I want to initialize a tracker inside my training loop using a Python client SDK so that training metrics (loss, accuracy, learning rate) are automatically intercepted and recorded per epoch.
* **Requirements:**
* The system must expose lightweight API endpoints or stateful streaming connections to receive JSON payloads from training scripts running locally or on remote clusters.
* Metrics must update atomically in the database without stalling the model's compute execution thread.



### Use Case 2: Multi-Run Analytical Performance Comparison

* **User Story:** As an MLOps Engineer, I want to select multiple distinct training runs via a web interface and compare their performance histories so that I can immediately identify the optimal hyperparameter configuration.
* **Requirements:**
* The system must query across thousands of variable historical points and execute statistical operations (e.g., finding the minimum loss, global maximum validation accuracy, or delta shifts).
* Users must be able to filter runs dynamically using nested hyperparameter variables (e.g., finding all runs where `optimizer == "AdamW"` and `learning_rate <= 0.001`).



### Use Case 3: Interactive Pipeline DAG (Directed Acyclic Graph) Visualization

* **User Story:** As a Platform Engineer, I want to inspect complex multi-stage machine learning workflows (Data Prep $\rightarrow$ Feature Extraction $\rightarrow$ Training $\rightarrow$ Optimization) to spot bottlenecks or stage-level execution failures.
* **Requirements:**
* The backend must maintain the execution topology and state transitions of hierarchical workflow steps.
* The frontend client must visually map these multi-stage dependencies as an interactive graph node network showing statuses (Succeeded, Failed, In-Progress) in real time.



### Use Case 4: Heavy Model Artifact Metadata Registration

* **User Story:** As an ML Engineer, I want my training script to register heavy model binary outputs (e.g., `.pt`, `.safetensors`, `.onnx` files) safely without bloating the core telemetry database.
* **Requirements:**
* The system must provide a handshake protocol where the backend acts as a coordinator, handing out short-lived pre-signed URLs.
* The training script must upload files directly to high-capacity cloud object storage, while the backend records immutable verification metadata (file paths, checksums, sizes) inside the run log.



---

## 3. Core Technical Stack

The architecture utilizes a high-concurrency backend paired with a dynamic single-page application frontend, utilizing specific components that align with established systems engineering and web standards:

| Layer | Component | Chosen Technology | Justification |
| --- | --- | --- | --- |
| **Data Producer** | **Client SDK** | **Python** | The industry standard for machine learning research and execution loops. |
| **Ingestion Engine** | **API Framework** | **Node.js & Express.js** | Event-driven, asynchronous I/O paradigm that easily processes thousands of simultaneous non-blocking HTTP or WebSocket metric updates. |
| **State Distribution** | **Real-Time Stream** | **Socket.io** | Abstracts low-level WebSocket frames, enabling reliable bi-directional channels to broadcast incoming metric vectors from the backend to the dashboard instantly. |
| **Primary Database** | **Document Store** | **MongoDB** | Eliminates strict relational schemas; models variable polymorphic hyperparameter spaces natively, and executes atomic element manipulation inside nested arrays via high-performance operators. |
| **Object Coordinator** | **Cloud Storage** | **AWS S3 / GCP Storage** | Enterprise-tier blob stores suited to host dense multi-gigabyte binary model files securely via pre-signed URL validation loops. |
| **User Interface** | **Frontend Client** | **React** | component-driven state architecture optimized for rendering high-frequency virtual DOM redraws, live charts, and complex graphical network grids. |
| **Infrastructure** | **Containerization** | **Docker** | Guarantees isolated, repeatable deployments across local developer machines and cloud instances. |

---

## 4. System Architecture & Component Mapping

```
+--------------------------------------------------------------+
|                      Python Client SDK                       |
|  - Hooks into training loops (PyTorch/TensorFlow)            |
|  - Ships hyperparameter profiles and real-time metric frames |
+--------------------------------------------------------------+
                               |
                               |  HTTP POST (Metadata) / WebSockets (Epoch Metrics)
                               v
+--------------------------------------------------------------+
|                  Express.js Backend Server                   |
|  - Validates polymorphic tracking payloads                  |
|  - Generates secure pre-signed URLs for binary storage       |
|  - Broadcasts live data frames via Socket.io events         |
+--------------------------------------------------------------+
           |                                       |
           | Write Operations                      | Emit Streams
           v                                       v
+-----------------------+              +-----------------------+
|  MongoDB Data Layer   |              |  React SPA Dashboard  |
| - Runs Collection     |              | - Live Multi-line UI  |
| - Pipelines DAG Store |              | - Interactive Graphs  |
+-----------------------+              +-----------------------+

```

---

## 5. MongoDB Document Collections Design

To avoid expensive relational operations, the data tier uses flat, expressive document structures.

### Collection: `runs`

Stores metadata, hyperparameters, and chronological training histories for individual executions.

```json
{
  "_id": "ObjectId",
  "experimentName": "String",
  "runName": "String",
  "status": "String (RUNNING | SUCCEEDED | FAILED)",
  "framework": "String",
  "hyperparameters": "Object (Polymorphic JSON key-values)",
  "metrics_history": {
    "loss": [
      { "epoch": "Integer", "value": "Number", "timestamp": "Date" }
    ],
    "accuracy": [
      { "epoch": "Integer", "value": "Number", "timestamp": "Date" }
    ]
  },
  "artifacts": [
    {
      "fileName": "String",
      "uri": "String",
      "fileSizeBytes": "Long"
    }
  ],
  "createdAt": "Date"
}

```

### Collection: `pipelines`

Uses an adjacency matrix structure embedded in a single document to model DAGs safely without recursive table scans.

```json
{
  "_id": "ObjectId",
  "pipelineName": "String",
  "version": "String",
  "nodes": [
    { "id": "String", "type": "String", "label": "String", "status": "String" }
  ],
  "edges": [
    { "id": "String", "source": "String", "target": "String" }
  ],
  "updatedAt": "Date"
}

```

---

## 6. Non-Functional & Performance Requirements

### Database Optimization & Query Efficiency

* **Indexing Strategy:** Compulsory compound indices must be set on `{ experimentName: 1, "hyperparameters.learning_rate": 1 }` and `{ status: 1 }` to maintain sub-millisecond lookups as telemetry historical indices scale.
* **Write Minimization:** The backend server must never overwrite root-level document layers during training updates. It must isolate edits using the atomic `$push` modifier targeting inner array paths to protect server memory profiles.

### Frontend Responsiveness & Rendering Control

* **Data Throttling:** The React user interface must not re-render components blindly upon every raw WebSocket packet reception. Incoming client updates must be stored in a local state buffer and batched onto UI charts at set interval periods (e.g., every 500ms) to prevent main-thread UI lagging during fast epochs.

## 7. Focus Features

### 1. Niche Down into Edge AI & TinyML Profiling
Most standard experiment trackers are built for massive cloud instances and focus almost entirely on mathematical loss/accuracy curves.

- The Feature: Position PipelineFlow as the go-to tracker for Resource-Constrained Environments (TinyML / Edge Robotics).

- How it works: Along with accuracy, your Python SDK can natively capture and display edge-hardware telemetry: RAM/VRAM memory caps, thermal throttling levels, battery consumption rates, and inference latency post-quantization (e.g., tracking the delta change when moving from Float32 to INT8 models).

### 2. Real-Time UI Streaming with True Data Throttling
MLflow and older open-source platforms often lag or crash when a model trains at blistering speeds (e.g., thousands of mini-batch steps per minute) because the UI tries to render every single incoming data frame.

- The Feature: A purely real-time, WebSocket-driven update cycle that uses backend window-aggregation and frontend frame-batching.

- How it works: Even if a training loop fires 1,000 metric payloads a second, your Express server batches them, and your React dashboard updates the charts smoothly at exactly 60fps (every 16.6ms) without locking up the user's browser thread.

## Notes

- The "Under 60 Seconds" Rule: Package the entire backend, frontend, and MongoDB instance into a single, highly optimized docker-compose.yml file. A developer should be able to spin up the entire infrastructure locally with one terminal command.

- Build a Drop-In Migration Layer: Create an aliased compatibility module in the Python SDK. If a user is already using MLflow, let them switch to our platform simply by changing their import line from `import mlflow` to `import pipelineflow as mlflow`.