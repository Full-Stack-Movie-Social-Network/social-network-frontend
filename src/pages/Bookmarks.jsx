// src/pages/Bookmarks.jsx
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { bookmarkAPI } from '../services/api';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const TMDB_IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    try {
      setLoading(true);
      const response = await bookmarkAPI.getMyBookmarks();
      setBookmarks(response.data.bookmarks);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (tmdbId) => {
    if (window.confirm('Remove this bookmark?')) {
      try {
        await bookmarkAPI.removeBookmark(tmdbId);
        setBookmarks(bookmarks.filter((b) => b.tmdbId !== tmdbId));
      } catch (error) {
        console.error('Error removing bookmark:', error);
        alert('Error removing bookmark');
      }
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
      <h1 className="mb-4">My Bookmarks</h1>

      {bookmarks.length === 0 ? (
        <div className="text-center my-5">
          <h3 className="text-muted">No bookmarks yet</h3>
          <p className="text-muted">
            Start bookmarking movies to keep track of what you want to watch!
          </p>
          <Link to="/search">
            <Button variant="primary">Search Movies</Button>
          </Link>
        </div>
      ) : (
        <Row>
          {bookmarks.map((bookmark) => (
            <Col key={bookmark._id} xs={6} sm={4} md={3} lg={2} className="mb-4">
              <Card className="movie-card h-100 border-0 shadow-sm">
                <Link to={`/movie/${bookmark.movie?.tmdbId}`}>
                  <Card.Img
                    variant="top"
                    src={
                      bookmark.movie?.posterPath
                        ? `${TMDB_IMAGE_BASE}/w500${bookmark.movie.posterPath}`
                        : 'https://via.placeholder.com/500x750?text=No+Image'
                    }
                    alt={bookmark.movie?.title}
                    style={{ height: '300px', objectFit: 'cover' }}
                  />
                </Link>
                <Card.Body>
                  <Link
                    to={`/movie/${bookmark.movie?.tmdbId}`}
                    className="text-decoration-none"
                  >
                    <Card.Title className="text-dark" style={{ fontSize: '0.9rem' }}>
                      {bookmark.movie?.title}
                    </Card.Title>
                  </Link>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <small className="text-muted">
                      {bookmark.movie?.releaseDate?.split('-')[0]}
                    </small>
                    <span className="rating-stars">
                      ⭐ {bookmark.movie?.voteAverage?.toFixed(1)}
                    </span>
                  </div>
                  {bookmark.note && (
                    <p className="small text-muted mb-2">"{bookmark.note}"</p>
                  )}
                  <Button
                    variant="outline-danger"
                    size="sm"
                    className="w-100"
                    onClick={() => handleRemove(bookmark.tmdbId)}
                  >
                    Remove
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default Bookmarks;