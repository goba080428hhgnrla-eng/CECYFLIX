const dns = require('dns');

dns.setServers([
    '8.8.8.8',
    '8.8.4.4'
]);

const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();

const Pelicula = require('./models/Pelicula');


mongoose.connect(process.env.MONGO_URI, {
    family: 4,
    serverSelectionTimeoutMS: 10000
})
.then(async () => {

    console.log("✅ MongoDB conectado");


    const peliculas = JSON.parse(
        fs.readFileSync(
            '../frontend/src/data/películas.json',
            'utf8'
        )
    );


    console.log(`Películas encontradas: ${peliculas.length}`);


    await Pelicula.deleteMany({});


    await Pelicula.insertMany(peliculas);


    console.log("✅ Películas importadas correctamente");


    process.exit();

})
.catch(error => {

    console.log("❌ Error:");
    console.log(error.message);

    process.exit(1);

});