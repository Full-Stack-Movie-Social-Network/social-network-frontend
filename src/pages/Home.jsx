// src/pages/Home.jsx
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { movieAPI, reviewAPI } from '../services/api';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [popularMovies, setPopularMovies] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const TMDB_IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load popular movies
      const moviesRes = await movieAPI.getPopular({ page: 1 });
      setPopularMovies(moviesRes.data.results.slice(0, 6));
      
      // Load recent reviews
      const reviewsRes = await reviewAPI.getAllReviews({ limit: 5 });
      setRecentReviews(reviewsRes.data.reviews);
      
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Hero Section */}
      <div className="bg-dark text-white rounded p-5 mb-4">
        <h1 className="display-4">Welcome to MovieSocial! 🎬</h1>
        <p className="lead">
          Discover, review, and share your favorite movies with a community of film enthusiasts.
        </p>
        {!isAuthenticated ? (
          <div>
            <Link to="/register">
              <Button variant="primary" size="lg" className="me-2">
                Get Started
              </Button>
            </Link>
            <Link to="/search">
              <Button variant="outline-light" size="lg">
                Browse Movies
              </Button>
            </Link>
          </div>
        ) : (
          <div>
            <p className="mb-2">Welcome back, <strong>{user?.username}</strong>!</p>
            <Link to="/search">
              <Button variant="primary" size="lg">
                Search Movies
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Popular Movies Section */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>Popular Movies</h2>
          <Link to="/search">
            <Button variant="outline-primary">View All</Button>
          </Link>
        </div>
        <Row>
          {popularMovies.map((movie) => (
            <Col key={movie.id} md={4} lg={2} className="mb-4">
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
      </section>

      {/* Recent Reviews Section */}
      {recentReviews.length > 0 && (
        <section className="mb-5">
          <h2 className="mb-3">Recent Reviews</h2>
          {recentReviews.map((review) => (
            <Card key={review._id} className="mb-3 review-card">
              <Card.Body>
                <div className="d-flex align-items-start">
                  <img
                    src={review.user?.avatar || 'https://via.placeholder.com/40'}
                    alt={review.user?.username}
                    className="user-avatar me-3"
                  />
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <Link 
                          to={`/profile/${review.user?._id}`}
                          className="text-decoration-none fw-bold"
                        >
                          {review.user?.username}
                          {review.user?.verifiedCritic && (
                            <span className="critic-badge ms-2">CRITIC</span>
                          )}
                        </Link>
                        <div className="text-muted small">
                          reviewed{' '}
                          <Link to={`/movie/${review.tmdbId}`}>
                            {review.movie?.title}
                          </Link>
                        </div>
                      </div>
                      <div className="rating-stars">
                        {'⭐'.repeat(review.rating)}
                      </div>
                    </div>
                    <p className="mt-2 mb-1">{review.content}</p>
                    <small className="text-muted">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </section>
      )}

      {/* Features Section */}
      <section className="mb-5">
        <h2 className="text-center mb-4">Why MovieSocial?</h2>
        <Row>
          <Col md={4} className="text-center mb-4">
            <div className="display-1">🔍</div>
            <h4>Discover Movies</h4>
            <p className="text-muted">
              Search from thousands of movies powered by TMDB
            </p>
          </Col>
          <Col md={4} className="text-center mb-4">
            <div className="display-1">✍️</div>
            <h4>Write Reviews</h4>
            <p className="text-muted">
              Share your thoughts and rate movies
            </p>
          </Col>
          <Col md={4} className="text-center mb-4">
            <div className="display-1">👥</div>
            <h4>Connect</h4>
            <p className="text-muted">
              Follow other movie lovers and build your network
            </p>
          </Col>
        </Row>
      </section>
    </Container>
  );
};

export default Home;