// src/pages/Profile.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Tabs, Tab, Form, Modal } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { userAPI, followAPI } from '../services/api';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser, isAuthenticated, updateUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({});

  const isOwnProfile = currentUser?._id === userId;
  const TMDB_IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      
      // Load user profile
      const userRes = await userAPI.getUserById(userId);
      setProfileUser(userRes.data.user);
      setEditForm(userRes.data.user);

      // Load reviews
      const reviewsRes = await userAPI.getUserReviews(userId);
      setReviews(reviewsRes.data.reviews);

      // Load bookmarks
      const bookmarksRes = await userAPI.getUserBookmarks(userId);
      setBookmarks(bookmarksRes.data.bookmarks);

      // Load followers
      const followersRes = await userAPI.getUserFollowers(userId);
      setFollowers(followersRes.data.followers);

      // Load following
      const followingRes = await userAPI.getUserFollowing(userId);
      setFollowing(followingRes.data.following);

      // Check if current user follows this profile
      if (isAuthenticated && !isOwnProfile) {
        try {
          const followRes = await followAPI.checkFollowStatus(userId);
          setIsFollowing(followRes.data.isFollowing);
        } catch (error) {
          console.error('Error checking follow status:', error);
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!isAuthenticated) {
      alert('Please login to follow users');
      return;
    }

    try {
      if (isFollowing) {
        await followAPI.unfollowUser(userId);
        setIsFollowing(false);
      } else {
        await followAPI.followUser(userId);
        setIsFollowing(true);
      }
      loadProfile(); // Reload to update counts
    } catch (error) {
      console.error('Follow error:', error);
      alert(error.response?.data?.message || 'Error updating follow status');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await userAPI.updateProfile(userId, {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        bio: editForm.bio,
        phone: editForm.phone
      });
      setProfileUser(res.data.user);
      updateUser(res.data.user);
      setShowEditModal(false);
    } catch (error) {
      console.error('Update error:', error);
      alert(error.response?.data?.message || 'Error updating profile');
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

  if (!profileUser) {
    return (
      <Container className="mt-5">
        <h3>User not found</h3>
      </Container>
    );
  }

  return (
    <>
      <div className="profile-header">
        <Container>
          <Row className="align-items-center">
            <Col md={2} className="text-center">
              <img
                src={profileUser.avatar || 'https://via.placeholder.com/150'}
                alt={profileUser.username}
                className="rounded-circle"
                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
              />
            </Col>
            <Col md={7}>
              <h2 className="mb-2">
                {profileUser.username}
                {profileUser.verifiedCritic && (
                  <span className="critic-badge ms-3">CRITIC</span>
                )}
              </h2>
              {(profileUser.firstName || profileUser.lastName) && (
                <p className="mb-2">
                  {profileUser.firstName} {profileUser.lastName}
                </p>
              )}
              {profileUser.bio && <p className="mb-2">{profileUser.bio}</p>}
              <div className="d-flex gap-4">
                <div>
                  <strong>{profileUser.reviewCount || 0}</strong> Reviews
                </div>
                <div>
                  <strong>{profileUser.followersCount || 0}</strong> Followers
                </div>
                <div>
                  <strong>{profileUser.followingCount || 0}</strong> Following
                </div>
              </div>
            </Col>
            <Col md={3} className="text-end">
              {isOwnProfile ? (
                <Button variant="primary" onClick={() => setShowEditModal(true)}>
                  Edit Profile
                </Button>
              ) : isAuthenticated ? (
                <Button
                  variant={isFollowing ? 'secondary' : 'primary'}
                  onClick={handleFollow}
                >
                  {isFollowing ? 'Unfollow' : 'Follow'}
                </Button>
              ) : null}
            </Col>
          </Row>
        </Container>
      </div>

      <Container className="mt-4">
        <Tabs defaultActiveKey="reviews" className="mb-3">
          <Tab eventKey="reviews" title={`Reviews (${reviews.length})`}>
            {reviews.length === 0 ? (
              <p className="text-muted">No reviews yet</p>
            ) : (
              reviews.map((review) => (
                <Card key={review._id} className="mb-3">
                  <Card.Body>
                    <div className="d-flex justify-content-between">
                      <div>
                        <Link to={`/movie/${review.movie?.tmdbId}`}>
                          <h5>{review.movie?.title}</h5>
                        </Link>
                        <div className="rating-stars mb-2">
                          {'⭐'.repeat(review.rating)}
                        </div>
                      </div>
                      <small className="text-muted">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                    <p className="mb-0">{review.content}</p>
                  </Card.Body>
                </Card>
              ))
            )}
          </Tab>

          <Tab eventKey="bookmarks" title={`Bookmarks (${bookmarks.length})`}>
            <Row>
              {bookmarks.length === 0 ? (
                <p className="text-muted">No bookmarks yet</p>
              ) : (
                bookmarks.map((bookmark) => (
                  <Col key={bookmark._id} xs={6} md={3} className="mb-3">
                    <Link to={`/movie/${bookmark.movie?.tmdbId}`}>
                      <Card className="movie-card">
                        <Card.Img
                          variant="top"
                          src={
                            bookmark.movie?.posterPath
                              ? `${TMDB_IMAGE_BASE}/w500${bookmark.movie.posterPath}`
                              : 'https://via.placeholder.com/300x450'
                          }
                          alt={bookmark.movie?.title}
                          style={{ height: '200px', objectFit: 'cover' }}
                        />
                        <Card.Body>
                          <Card.Title style={{ fontSize: '0.9rem' }}>
                            {bookmark.movie?.title}
                          </Card.Title>
                        </Card.Body>
                      </Card>
                    </Link>
                  </Col>
                ))
              )}
            </Row>
          </Tab>

          <Tab eventKey="followers" title={`Followers (${followers.length})`}>
            <Row>
              {followers.length === 0 ? (
                <p className="text-muted">No followers yet</p>
              ) : (
                followers.map((follower) => (
                  <Col key={follower._id} md={4} className="mb-3">
                    <Card>
                      <Card.Body>
                        <div className="d-flex align-items-center">
                          <img
                            src={follower.avatar || 'https://via.placeholder.com/50'}
                            alt={follower.username}
                            className="rounded-circle me-3"
                            style={{ width: '50px', height: '50px' }}
                          />
                          <div>
                            <Link to={`/profile/${follower._id}`}>
                              <strong>{follower.username}</strong>
                            </Link>
                            <div className="text-muted small">
                              {follower.followersCount} followers
                            </div>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))
              )}
            </Row>
          </Tab>

          <Tab eventKey="following" title={`Following (${following.length})`}>
            <Row>
              {following.length === 0 ? (
                <p className="text-muted">Not following anyone yet</p>
              ) : (
                following.map((user) => (
                  <Col key={user._id} md={4} className="mb-3">
                    <Card>
                      <Card.Body>
                        <div className="d-flex align-items-center">
                          <img
                            src={user.avatar || 'https://via.placeholder.com/50'}
                            alt={user.username}
                            className="rounded-circle me-3"
                            style={{ width: '50px', height: '50px' }}
                          />
                          <div>
                            <Link to={`/profile/${user._id}`}>
                              <strong>{user.username}</strong>
                            </Link>
                            <div className="text-muted small">
                              {user.followersCount} followers
                            </div>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))
              )}
            </Row>
          </Tab>
        </Tabs>
      </Container>

      {/* Edit Profile Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleEditSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>First Name</Form.Label>
              <Form.Control
                type="text"
                value={editForm.firstName || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, firstName: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Last Name</Form.Label>
              <Form.Control
                type="text"
                value={editForm.lastName || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, lastName: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Bio</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editForm.bio || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, bio: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="text"
                value={editForm.phone || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, phone: e.target.value })
                }
              />
            </Form.Group>

            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Profile;