fetch("http://localhost:5000/tasks")
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));
