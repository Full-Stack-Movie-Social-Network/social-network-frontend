// src/pages/Search.jsx
import { useState, useEffect } from 'react';
import { Container, Form, Button, Row, Col, Card } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { movieAPI } from '../services/api';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const TMDB_IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      performSearch(q);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query });
      performSearch(query);
    }
  };

  const performSearch = async (searchQuery) => {
    try {
      setLoading(true);
      setHasSearched(true);
      const response = await movieAPI.searchMovies({ query: searchQuery });
      setMovies(response.data.results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <h1 className="mb-4">Search Movies</h1>

      {/* Search Form */}
      <Form onSubmit={handleSubmit} className="mb-4">
        <Row>
          <Col md={10}>
            <Form.Control
              type="text"
              placeholder="Search for movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              size="lg"
            />
          </Col>
          <Col md={2}>
            <Button type="submit" variant="primary" size="lg" className="w-100">
              Search
            </Button>
          </Col>
        </Row>
      </Form>

      {/* Loading State */}
      {loading && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {/* Results */}
      {!loading && hasSearched && (
        <>
          <h4 className="mb-3">
            {movies.length > 0
              ? `Found ${movies.length} results for "${query}"`
              : `No results found for "${query}"`}
          </h4>

          <Row>
            {movies.map((movie) => (
              <Col key={movie.id} xs={6} sm={4} md={3} lg={2} className="mb-4">
                <Link to={`/movie/${movie.id}`} className="text-decoration-none">
                  <Card className="movie-card h-100 border-0 shadow-sm">
                    <Card.Img
                      variant="top"
                      src={
                        movie.poster_path
                          ? `${TMDB_IMAGE_BASE}/w500${movie.poster_path}`
                          : 'https://via.placeholder.com/500x750?text=No+Image'
                      }
                      alt={movie.title}
                      style={{ height: '300px', objectFit: 'cover' }}
                    />
                    <Card.Body>
                      <Card.Title className="text-dark" style={{ fontSize: '0.9rem' }}>
                        {movie.title}
                      </Card.Title>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          {movie.release_date?.split('-')[0]}
                        </small>
                        <span className="rating-stars">
                          ⭐ {movie.vote_average?.toFixed(1)}
                        </span>
                      </div>
                    </Card.Body>
                  </Card>
                </Link>
              </Col>
            ))}
          </Row>
        </>
      )}

      {/* Initial State */}
      {!hasSearched && !loading && (
        <div className="text-center my-5">
          <h3 className="text-muted">🔍 Search for your favorite movies</h3>
          <p className="text-muted">Enter a movie title in the search box above</p>
        </div>
      )}
    </Container>
  );
};

export default Search;