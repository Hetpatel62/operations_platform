const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const dbFile = path.join(__dirname, '../db/ops.db');
const db = new sqlite3.Database(dbFile);

// Basic API: health, logs, tickets, content config, run simple integrity checks
app.get('/api/health', (req,res) => {
  res.json({status: 'ok', uptime: process.uptime()});
});

app.get('/api/logs', (req,res) => {
  db.all("SELECT id,level,message,created_at FROM logs ORDER BY created_at DESC LIMIT 200", (err, rows) => {
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

app.post('/api/logs', (req,res) => {
  const {level,message} = req.body;
  db.run("INSERT INTO logs(level,message) VALUES(?,?)", [level,message], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({id: this.lastID});
  });
});

app.get('/api/tickets', (req,res) => {
  db.all("SELECT * FROM tickets ORDER BY created_at DESC", (err,rows) => {
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

app.post('/api/tickets', (req,res) => {
  const {title,steps,reporter} = req.body;
  db.run("INSERT INTO tickets(title,steps,reporter,status) VALUES(?,?,?, 'Open')", [title,steps,reporter], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({id:this.lastID});
  });
});

app.post('/api/tickets/:id/reproduce', (req,res) => {
  const id = req.params.id;
  const {notes} = req.body;
  db.run("UPDATE tickets SET reproduction_notes = ?, status='Reproduced' WHERE id = ?", [notes,id], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({changed: this.changes});
  });
});

// Content configuration stored as JSON in DB
app.get('/api/content', (req,res) => {
  db.get("SELECT value FROM config WHERE key='content'", (err,row) => {
    if(err) return res.status(500).json({error:err.message});
    res.json(row ? JSON.parse(row.value) : {});
  });
});

app.post('/api/content', (req,res) => {
  const payload = JSON.stringify(req.body);
  db.run("INSERT OR REPLACE INTO config(key,value) VALUES('content',?)", [payload], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({ok:true});
  });
});

// Run simple integrity checks: duplicates, nulls
app.get('/api/integrity', (req,res) => {
  const results = {};
  db.get("SELECT COUNT(*) as cnt FROM users WHERE email IS NULL OR email = ''", (e,r) => {
    results.missingEmails = r ? r.cnt : 0;
    db.get("SELECT COUNT(*) as dup FROM (SELECT email FROM users GROUP BY email HAVING COUNT(*)>1)", (e2,r2) => {
      results.duplicateEmails = r2 ? r2.dup : 0;
      res.json(results);
    });
  });
});

const PORT = process.env.PORT || 4010;
app.listen(PORT, () => console.log('Server listening on', PORT));
