import { useState, useEffect } from 'react';
import { Alert, Button, Container, Form, Navbar } from 'react-bootstrap';
import PlaceList from './components/PlaceList';
import PlacesMap from './components/PlacesMap';
import LoginForm from './components/LoginForm';
import PlaceForm from './components/PlaceForm';
import * as api from './api';
import type { Place, PlaceInput, User } from './types';
import { translations } from './translations';
import type { Language } from './translations';
import type { LatLngBounds } from 'leaflet';

// When the form is open: its title, starting values and (when editing) the place id
type FormState = { title: string; initial: PlaceInput; placeId?: number };

type Theme = 'light' | 'dark' | 'green'| 'pink' | 'gray';

const getInitialTheme = (): Theme => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' || saved === 'dark' || saved === 'green'||saved === 'pink' || saved === 'gray'
        ? saved
        : 'light';
};

const App = () => {
    const [places, setPlaces] = useState<Place[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [user, setUser] = useState<User | null>(api.loadUser); // logged in user from local storage
    const [showLogin, setShowLogin] = useState(false);
    const [form, setForm] = useState<FormState | null>(null);
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');
    const [bounds, setBounds] = useState<LatLngBounds | null>(null);
    const [theme, setTheme] = useState<Theme>(getInitialTheme);
    const [language, setLanguage] = useState<Language>(() => {
        const saved = localStorage.getItem('language');
        return saved === 'de' || saved === 'en' || saved === 'el' || saved === 'fi' || saved === 'bn' ? saved : 'de';
    });

    const t = translations[language];
    const shownPlaces = places.filter((p) =>
        p.Name.toLowerCase().includes(search.toLowerCase()),
    ); 
    const listPlaces = shownPlaces.filter(
        (p) => !bounds || bounds.contains([p.Latitude, p.Longitude]),
    );

    useEffect(() => {
        localStorage.setItem('language', language);
        document.documentElement.setAttribute('lang', language);
    }, [language]);

    useEffect(() => {
        document.documentElement.setAttribute('data-bs-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    
    useEffect(() => {
        const getAllPlaces = async () => {
            try {
                setPlaces(await api.getPlaces());
            } catch {
                setMessage(t.loadError);
            }
        };
        getAllPlaces();
    }, [t.loadError]);

    // ---------- login ----------
    const handleLogin = (loggedIn: User) => {
        api.saveUser(loggedIn); // the token is stored in local storage
        setUser(loggedIn);
        setShowLogin(false);
        setMessage(t.welcome(loggedIn.Name));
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
            setMessage(t.loginExpired);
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
            title: t.addPlace,
            initial: { Name: '', Latitude: lat, Longitude: lng },
        });
    };

    const openEditForm = (place: Place) => {
        setForm({ title: t.editPlace, initial: place, placeId: place.ID });
    };

    const savePlace = async (input: PlaceInput) => {
        if (!user || !form) {
            return;
        }
        try {
            if (form.placeId !== undefined) {
                const edited = await api.editPlace(form.placeId, input, user);
                setPlaces((current) =>
                    current.map((p) => (p.ID === edited.ID ? edited : p)),
                );
                setSelectedId(edited.ID);
                setMessage(t.placeUpdated);
            } else {
                const added = await api.addPlace(input, user);
                setPlaces((current) => [...current, added]);
                setSelectedId(added.ID);
                setMessage(t.placeAdded);
            }
            setForm(null);
        } catch (err) {
            if (!isLoginExpired(err)) {
                throw err; // the form shows the error
            }
        }
    };

    const removePlace = async (place: Place) => {
        if (!user || !window.confirm(t.deleteConfirm(place.Name))) {
            return;
        }
        try {
            await api.deletePlace(place.ID, user);
            setPlaces((current) => current.filter((p) => p.ID !== place.ID));
            setSelectedId(null);
            setMessage(t.placeDeleted);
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
            <Navbar className="app-navbar">
                <Container fluid>
                    <Navbar.Brand>{t.appTitle}</Navbar.Brand>
                    <select
                        aria-label="Select language"
                        className="form-select form-select-sm w-auto"
                        value={language}
                        onChange={(event) => setLanguage(event.target.value as Language)}
                    >
                        <option value="de">Deutsch</option>
                        <option value="en">English</option>
                        <option value="el">Ελληνικά</option>
                        <option value="fi">Suomi</option>
                        <option value="bn">bangla</option>
                    </select>
                    <div className="d-flex align-items-center gap-2">
                        <select
                            aria-label="Theme auswählen"
                            className="form-select form-select-sm w-auto"
                            value={theme}
                            onChange={(event) => setTheme(event.target.value as Theme)}
                        >
                            <option value="light">{t.themeLight}</option>
                            <option value="dark">{t.themeDark}</option>
                            <option value="green">{t.themeGreen}</option>
                            <option value="pink">{t.themePink}</option>
                            <option value="gray">{t.themeGray}</option>     
                        </select>
                        <Button
                            size="sm"
                            variant="success"
                            onClick={() => openAddForm()}
                        >
                            {t.add}
                        </Button>
                        {user ? (
                            <>
                                <Navbar.Text className="d-none d-sm-inline">
                                    {user.Name}
                                </Navbar.Text>
                                <Button
                                    size="sm"
                                    variant={theme === 'light' ? 'outline-dark' : 'outline-light'}
                                    onClick={logout}
                                >
                                    {t.logout}
                                </Button>
                            </>
                        ) : (
                            <Button
                                size="sm"
                                variant={theme === 'light' ? 'outline-dark' : 'outline-light'}
                                onClick={() => setShowLogin(true)}
                            >
                                {t.login}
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
                        onBoundsChange={setBounds}   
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
                    <Form.Control
                        className="m-2 w-auto"
                        placeholder={t.searchPlaceholder}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="mx-2 small text-muted">
                        📍 {listPlaces.length} / {places.length}
                    </div>
                    <PlaceList
                        places={listPlaces}
                        selectedId={selectedId}
                        user={user}
                        onSelect={selectPlace}
                        onEdit={openEditForm}
                        onDelete={removePlace}
                        language={language}
                    />
                </section>
            </main>

            {showLogin && (
                <LoginForm
                    onLogin={handleLogin}
                    onClose={() => setShowLogin(false)}
                    language={language}
                />
            )}
            {form && (
                <PlaceForm
                    title={form.title}
                    initial={form.initial}
                    onSave={savePlace}
                    onClose={() => setForm(null)}
                    language={language}
                />
            )}
        </div>
    );
};

export default App;
