const express = require('express');
const store = require('../db/store');

const router = express.Router();

// Route params are always strings; return the id as a positive integer, or null if invalid.
function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router
  .route('/')
  // GET /users — list all users.
  .get((req, res) => {
    res.json(store.listUsers());
  })
  // POST /users — create a user. Requires name and email.
  .post((req, res) => {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }
    const user = store.createUser({ name, email });
    return res.status(201).json(user);
  });

router
  .route('/:id')
  // GET /users/:id — fetch one user, 400 on a malformed id, 404 if it doesn't exist.
  .get((req, res) => {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }
    const user = store.getUser(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user);
  })
  // PUT /users/:id — update an existing user (added in Project 2).
  .put((req, res) => {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }
    const { name, email } = req.body;
    if (name === undefined && email === undefined) {
      return res.status(400).json({ error: 'name or email is required' });
    }
    const user = store.updateUser(id, { name, email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user);
  })
  // DELETE /users/:id — remove a user, 204 on success.
  .delete((req, res) => {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }
    const user = store.deleteUser(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.status(204).end();
  });

module.exports = router;
