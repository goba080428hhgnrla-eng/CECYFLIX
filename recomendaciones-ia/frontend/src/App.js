import React, { useState, useEffect } from 'react';
import './App.css';

function App() {

  const [peliculas, setPeliculas] = useState([]);
  const [peliculasFiltradas, setPeliculasFiltradas] = useState([]);
  const [input, setInput] = useState('');
  const [recomendacionIA, setRecomendacionIA] = useState('');
  const [peliculasRecomendadas, setPeliculasRecomendadas] = useState([]);

  // Cargar películas desde MongoDB
  useEffect(() => {
    fetch('https://cecyflix-w265.onrender.com/api/peliculas')
      .then((res) => res.json())
      .then((data) => {
        setPeliculas(data);
        setPeliculasFiltradas(data);
      })
      .catch((err) =>
        console.error('Error al obtener películas:', err)
      );
  }, []);

  // Buscar por título o género
  const handleBuscarTexto = () => {

    const texto = input.toLowerCase();

    const filtradas = peliculas.filter((peli) =>
      peli.titulo.toLowerCase().includes(texto) ||
      peli.genero.toLowerCase().includes(texto) ||
      peli.titulo.toLowerCase().startsWith(texto)
    );

    setPeliculasFiltradas(filtradas);
    setPeliculasRecomendadas([]);
    setRecomendacionIA('');
  };

  // Buscar por descripción usando IA
  const handleBuscarDescripcion = async () => {

    setRecomendacionIA('Pensando...');
    setPeliculasRecomendadas([]);
    setPeliculasFiltradas([]);

    try {

      const response = await fetch('https://cecyflix-w265.onrender.com/api/recomendaciones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: `Tengo una base de datos con estas películas: ${peliculas
            .map((p) => p.titulo)
            .join(', ')}. Quiero que me digas solo los títulos de las películas que coincidan con esta descripción: "${input}". Devuélveme únicamente los títulos separados por comas.`
        })
      });

      const data = await response.json();

      const textoIA = data.recomendacion.toLowerCase();

      setRecomendacionIA(data.recomendacion);

      const coincidencias = peliculas.filter((peli) =>
        textoIA.includes(peli.titulo.toLowerCase())
      );

      setPeliculasRecomendadas(coincidencias);

    } catch (err) {

      console.error(err);
      setRecomendacionIA('Error al obtener recomendación IA.');

    }

  };

  return (

    <div className="App">

      <h1 className="titulo">CECYFLIX</h1>

      <div className="buscador">

        <input
          type="text"
          placeholder="¿Qué te gustaría ver hoy?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button onClick={handleBuscarTexto}>
          Buscar
        </button>

        <button
          onClick={handleBuscarDescripcion}
          className="btn-ia"
        >
          Buscar por descripción
        </button>

      </div>

      {/* Resultado IA */}

      {recomendacionIA && (

        <div className="bloque-recomendaciones">

          <h2>Recomendación IA</h2>

          <p>{recomendacionIA}</p>

        </div>

      )}

      {/* Películas recomendadas */}

      {peliculasRecomendadas.length > 0 && (

        <div className="galeria">

          <h2>Películas recomendadas por IA</h2>

          <div className="grid">

            {peliculasRecomendadas.map((peli) => (

              <div className="tarjeta" key={peli._id}>

                <img
                  src={peli.poster}
                  alt={peli.titulo}
                />

                <div className="info">

                  <h3>{peli.titulo}</h3>

                  <p>{peli.descripcion}</p>

                  <span>{peli.genero}</span>

                </div>

              </div>

            ))}

          </div>

        </div>

      )}

      {/* Todas las películas */}

      <div className="galeria">

        <h2>Todas las películas</h2>

        <div className="grid">

          {peliculasFiltradas.map((peli) => (

            <div className="tarjeta" key={peli._id}>

              <img
                src={peli.poster}
                alt={peli.titulo}
              />

              <div className="info">

                <h3>{peli.titulo}</h3>

                <p>{peli.descripcion}</p>

                <span>{peli.genero}</span>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>

  );

}

export default App;