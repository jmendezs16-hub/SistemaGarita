from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
import database, models

app = FastAPI()

models.Base.metadata.create_all(bind=database.engine)

@app.post("/users/")
def create_user(name:str, email:str, db: Session = Depends(database.get_db)):
    new_user = models.User(name=name, email=email)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.get("/users/")
def list_users(db: Session = Depends(database.get_db)):
    users = db.query(models.User).all()
    return users