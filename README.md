# \# Task Management Application

# 

# A full-stack task management application built with \*\*FastAPI, PostgreSQL, SQLAlchemy, and React\*\*. The application provides secure user authentication and task management features through a RESTful API and an interactive frontend.

# 

# \## Features

# 

# \### Backend

# \- RESTful API built with FastAPI.

# \- User registration and login.

# \- JWT-based authentication and authorization.

# \- Secure password hashing.

# \- Create, read, update, and delete tasks.

# \- User-specific task access.

# \- Task filtering by completion status.

# \- Search and sorting functionality.

# \- Task priorities and due dates.

# \- Pagination support.

# \- Input validation and structured error handling.

# \- PostgreSQL integration using SQLAlchemy.

# \- Automated tests using pytest.

# 

# \### Frontend

# \- React-based user interface.

# \- User login and authentication.

# \- Task dashboard.

# \- Create, edit, and delete tasks.

# \- Task search, filtering, and sorting.

# \- Priority management.

# \- Due-date tracking and overdue indicators.

# \- Responsive interface.

# \- Form validation and error handling.

# 

# \## Tech Stack

# 

# | Category | Technologies |

# |---|---|

# | Backend | Python, FastAPI |

# | Frontend | React, JavaScript, HTML, CSS |

# | Database | PostgreSQL |

# | ORM | SQLAlchemy |

# | Authentication | JWT, OAuth2 |

# | Password Security | pwdlib |

# | Testing | pytest |

# | API Documentation | Swagger UI, OpenAPI |

# | Version Control | Git, GitHub |

# 

# \## Project Structure

# 

# ```text

# task-management-api/

# │

# ├── app/

# │   ├── models/

# │   ├── routers/

# │   ├── schemas/

# │   ├── main.py

# │   ├── database.py

# │   ├── config.py

# │   ├── security.py

# │   ├── dependencies.py

# │   └── exceptions.py

# │

# ├── tests/

# ├── alembic/

# ├── frontend/

# ├── .gitignore

# ├── requirements.txt

# └── README.md

# ```

# 

# \*The structure above is a high-level overview. Your actual project folders may contain additional files.\*

# 

# \## Getting Started

# 

# \### Prerequisites

# 

# \- Python 3.10 or later

# \- Node.js and npm

# \- PostgreSQL

# \- Git

# 

# \### 1. Clone the repository

# 

# ```bash

# git clone https://github.com/niranjananumula15/task-management-api.git

# cd task-management-api

# ```

# 

# \### 2. Backend Setup

# 

# Create and activate a virtual environment:

# 

# ```bash

# python -m venv venv

# ```

# 

# Windows PowerShell:

# 

# ```powershell

# .\\venv\\Scripts\\Activate.ps1

# ```

# 

# Install dependencies:

# 

# ```bash

# pip install -r requirements.txt

# ```

# 

# \### 3. Environment Configuration

# 

# Create a `.env` file in the appropriate backend configuration directory and configure the required database and authentication settings.

# 

# Keep secret keys and database credentials out of source control.

# 

# \### 4. Database Setup

# 

# Create a PostgreSQL database and configure the database connection in your environment settings.

# 

# Run the project's database migrations if required.

# 

# \### 5. Start the Backend

# 

# ```bash

# uvicorn app.main:app --reload

# ```

# 

# Backend API:

# 

# ```text

# http://127.0.0.1:8000

# ```

# 

# Interactive API documentation:

# 

# ```text

# http://127.0.0.1:8000/docs

# ```

# 

# \### 6. Frontend Setup

# 

# Navigate to the frontend directory:

# 

# ```bash

# cd frontend

# ```

# 

# Install dependencies:

# 

# ```bash

# npm install

# ```

# 

# Start the frontend:

# 

# ```bash

# npm run dev

# ```

# 

# Use the local URL displayed in your terminal to access the application.

# 

# \## API Endpoints

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | POST | `/users/register` | Register a new user |

# | POST | `/auth/login` | Authenticate and obtain an access token |

# | GET | `/auth/me` | Retrieve the authenticated user |

# | POST | `/tasks/` | Create a task |

# | GET | `/tasks/` | Retrieve tasks |

# | GET | `/tasks/{task\_id}` | Retrieve a specific task |

# | PUT | `/tasks/{task\_id}` | Update a task |

# | DELETE | `/tasks/{task\_id}` | Delete a task |

# 

# Protected endpoints require a valid access token.

# 

# \## Running Tests

# 

# Run the backend test suite from the project root:

# 

# ```bash

# pytest

# ```

# 

# \## Security

# 

# \- Passwords are securely hashed.

# \- JWT-based authentication protects private endpoints.

# \- Users can access and manage their own tasks.

# \- Environment variables are used for sensitive configuration.

# \- Request data is validated using Pydantic schemas.

# 

# \## Future Enhancements

# 

# \- Docker-based deployment.

# \- Cloud deployment.

# \- CI/CD automation.

# \- Additional analytics and productivity insights.

# 

# \## Author

# 

# \*\*Niranjan Reddy\*\*

# 

# GitHub: \[niranjananumula15](https://github.com/niranjananumula15)

# 

# \---

# 

# If you find this project useful, feel free to explore the repository and its implementation.

