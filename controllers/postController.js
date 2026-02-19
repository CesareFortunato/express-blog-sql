const posts = require('../data/postsData');

// importo db
const connection = require('../data/db');


// funzione per centralizzare parseInt dell'ID
const parseId = (req) => parseInt(req.params.id);


// funzione per cntralizzare il find dall' ID
const findPostByID = (id) => posts.find(post => post.id === id);


// funzione per centralizzare il messaggio d'errore

function notFound(res, message = "Risorsa non trovata") {
    return res.status(404).json({ error: "Not Found", message });
}



// logica index
function index(req, res) {



    //preparo la query

    const sql = 'SELECT * FROM posts';

    // eseguire la query
    connection.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });

        res.json(results);
    });
}

// logica show
function show(req, res) {
  const { id } = req.params;

  const sqlPost = 'SELECT * FROM posts WHERE id = ?';

  connection.query(sqlPost, [id], (err, postResults) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    if (postResults.length === 0) return res.status(404).json({ error: 'Post not found' });

    const post = postResults[0];

    const sqlTags = `
      SELECT tags.id, tags.label
      FROM tags
      JOIN post_tag ON tags.id = post_tag.tag_id
      WHERE post_tag.post_id = ?;
    `;

    connection.query(sqlTags, [id], (err, tagResults) => {
      if (err) return res.status(500).json({ error: 'Database query failed' });

      return res.json({
        ...post,
        tags: tagResults
      });
    });
  });
}




// logica create
function create(req, res) {

    // creo un id nuovo per ogni post che aggiungo
    const newId = Date.now();


    // creo un nuovo oggetto post
    const newPost = {
        id: newId,
        title: req.body.title,
        content: req.body.content,
        tags: req.body.tags
    }


    // aggiungo il post alla lista
    posts.push(newPost);

    console.log(posts);

    res.status(201);

    res.json(newPost);

}


// logica update
function update(req, res) {

    // prendo id dall'URL e lo trasformiamo in un numero
    const id = parseId(req);


    // trovo il post con l'id
    const post = findPostByID(id);


    // controllo se il post esiste
    if (!post) {
        return notFound(res, "Questo post non esiste")
    }

    // aggiorniamo il post

    post.title = req.body.title;
    post.content = req.body.content;
    post.tags = req.body.tags;

    console.log(posts);

    res.json(posts)


}

// logica modify

function modify(req, res) {

    // prendo id dall'URL
    const id = parseId(req);

    // trovo il post
    const post = findPostByID(id);

    // controllo esistenza
    if (!post) {
        return notFound(res, "Questo post non esiste");
    }

    // aggiorno solo i campi presenti nel body
    Object.assign(post, req.body);

    res.json({
        message: `Post ${id} modificato correttamente`,
        post
    });
}



// logica destroy
function destroy(req, res) {

    // recuperiamo l'id dall' URL 
    const { id } = req.params;


    connection.query('DELETE FROM posts WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: 'Failed to delete post' });
        res.sendStatus(204)
    });
}

module.exports = { index, show, create, update, destroy, modify }

