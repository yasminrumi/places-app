import { useState, useEffect } from 'react';
import { Alert, Button, Container, Navbar } from 'react-bootstrap';
import PlaceList from './components/PlaceList';
import PlacesMap from './components/PlacesMap';
import LoginForm from './components/LoginForm';
import PlaceForm from './components/PlaceForm';
import * as api from './api';
import type { Place, PlaceInput, User } from './types';

// When the form is open: its title, starting values and (when editing) the place id
type FormState = { title: string; initial: PlaceInput; placeId?: number };

const App = () => {
    const [places, setPlaces] = useState<Place[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [user, setUser] = useState<User | null>(api.loadUser); // logged in user from local storage
    const [showLogin, setShowLogin] = useState(false);
    const [form, setForm] = useState<FormState | null>(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const getAllPlaces = async () => {
            try {
                setPlaces(await api.getPlaces());
            } catch {
                setMessage('Could not load places. Is the server running?');
            }
        };
        getAllPlaces();
    }, []);

    // ---------- login ----------
    const handleLogin = (loggedIn: User) => {
        api.saveUser(loggedIn); // the token is stored in local storage
        setUser(loggedIn);
        setShowLogin(false);
        setMessage('Welcome, ' + loggedIn.Name + '!');
    };

    const logout = () => {
        api.removeUser();
        setUser(null);
    };

    // If the server says the token is not valid (401), log out and ask to log in again
    const isLoginExpired = (err: unknown) => {
        if (err instanceof api.ApiError && err.status === 401) {
            logout();
            setForm(null);
            setShowLogin(true);
            setMessage('Your login has expired. Please log in again.');
            return true;
        }
        return false;
    };

    // ---------- list <-> map ----------
    const selectPlace = (id: number) => {
        setSelectedId(id);
        document
            .getElementById('place-' + id)
            ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    // ---------- add / edit / delete ----------
    const openAddForm = (lat = 62.6, lng = 29.76) => {
        if (!user) {
            setShowLogin(true);
            return;
        }
        setForm({
            title: 'Add a new place',
            initial: { Name: '', Latitude: lat, Longitude: lng },
        });
    };

    const openEditForm = (place: Place) => {
        setForm({ title: 'Edit place', initial: place, placeId: place.ID });
    };

    const savePlace = async (input: PlaceInput) => {
        if (!user || !form) {
            return;
        }
        try {
            if (form.placeId) {
                const edited = await api.editPlace(form.placeId, input, user);
                setPlaces(places.map((p) => (p.ID === edited.ID ? edited : p)));
                setSelectedId(edited.ID);
                setMessage('Place updated.');
            } else {
                const added = await api.addPlace(input, user);
                setPlaces([...places, added]);
                setSelectedId(added.ID);
                setMessage('Place added.');
            }
            setForm(null);
        } catch (err) {
            if (!isLoginExpired(err)) {
                throw err; // the form shows the error
            }
        }
    };

    const removePlace = async (place: Place) => {
        if (!user || !window.confirm('Delete "' + place.Name + '"?')) {
            return;
        }
        try {
            await api.deletePlace(place.ID, user);
            setPlaces(places.filter((p) => p.ID !== place.ID));
            setSelectedId(null);
            setMessage('Place deleted.');
        } catch (err) {
            if (!isLoginExpired(err)) {
                setMessage((err as Error).message);
            }
        }
    };

    // Clicking on the map opens the add form at that spot (only when logged in)
    const handleMapClick = (lat: number, lng: number) => {
        if (user) {
            openAddForm(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
        }
    };

    return (
        <div className="app">
            <Navbar bg="dark" data-bs-theme="dark">
                <Container fluid>
                    <Navbar.Brand>📍 Places</Navbar.Brand>
                    <div className="d-flex align-items-center gap-2">
                        <Button
                            size="sm"
                            variant="success"
                            onClick={() => openAddForm()}
                        >
                            + Add
                        </Button>
                        {user ? (
                            <>
                                <Navbar.Text className="d-none d-sm-inline">
                                    {user.Name}
                                </Navbar.Text>
                                <Button
                                    size="sm"
                                    variant="outline-light"
                                    onClick={logout}
                                >
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <Button
                                size="sm"
                                variant="outline-light"
                                onClick={() => setShowLogin(true)}
                            >
                                Login
                            </Button>
                        )}
                    </div>
                </Container>
            </Navbar>

            <main className="content">
                <section className="map-area">
                    <PlacesMap
                        places={places}
                        selectedId={selectedId}
                        onSelect={selectPlace}
                        onMapClick={handleMapClick}
                    />
                </section>
                <section className="list-area">
                    {message && (
                        <Alert
                            variant="info"
                            className="m-2"
                            dismissible
                            onClose={() => setMessage('')}
                        >
                            {message}
                        </Alert>
                    )}
                    <PlaceList
                        places={places}
                        selectedId={selectedId}
                        user={user}
                        onSelect={selectPlace}
                        onEdit={openEditForm}
                        onDelete={removePlace}
                    />
                </section>
            </main>

            {showLogin && (
                <LoginForm
                    onLogin={handleLogin}
                    onClose={() => setShowLogin(false)}
                />
            )}
            {form && (
                <PlaceForm
                    title={form.title}
                    initial={form.initial}
                    onSave={savePlace}
                    onClose={() => setForm(null)}
                />
            )}
        </div>
    );
};

export default App;
