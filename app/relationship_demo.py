
from app.database import SessionLocal
from app.models.user import User
from app.models.task import Task

db = SessionLocal()

try:
    user = User(
        username="niranjan",
        email="niranjan@example.com",
        hashed_password="temporary_hash"
    )

    task = Task(
        title="Learn SQLAlchemy relationships",
        description="Practise ORM relationships",
        owner=user
    )

    db.add(user)
    db.add(task)
    db.commit()

    print("Username:", task.owner.username)
    print("Task:", user.tasks[0].title)

finally:
    db.close()
