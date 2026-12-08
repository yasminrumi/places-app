import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';
import type { PlaceInput } from '../types';
import { translations, type Language } from '../translations';

type PlaceFormProps = {
    title: string;
    initial: PlaceInput;
    onSave: (place: PlaceInput) => Promise<void>;
    onClose: () => void;
    language: Language;
};

// Used both for adding a new place and editing an existing one
const PlaceForm = ({ title, initial, onSave, onClose, language }: PlaceFormProps) => {
    const [name, setName] = useState(initial.Name);
    const [lat, setLat] = useState(String(initial.Latitude));
    const [lng, setLng] = useState(String(initial.Longitude));
    const [error, setError] = useState('');
    const t = translations[language];

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName) {
            setError(t.enterName);
            return;
        }
        try {
            await onSave({
                Name: trimmedName,
                Latitude: Number(lat),
                Longitude: Number(lng),
            });
        } catch (err) {
            setError((err as Error).message);
        }
    };

    return (
        <Modal show onHide={onClose} centered fullscreen="sm-down">
            <Form onSubmit={handleSubmit}>
                <Modal.Header closeButton>
                    <Modal.Title>{title}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form.Group className="mb-3" controlId="placeName">
                        <Form.Label>{t.name}</Form.Label>
                        <Form.Control
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                            autoFocus
                        />
                    </Form.Group>
                    <Row>
                        <Col>
                            <Form.Group controlId="latitude">
                                <Form.Label>{t.latitude}</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="any"
                                    min={-90}
                                    max={90}
                                    value={lat}
                                    onChange={(event) => setLat(event.target.value)}
                                    required
                                />
                            </Form.Group>
                        </Col>
                        <Col>
                            <Form.Group controlId="longitude">
                                <Form.Label>{t.longitude}</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="any"
                                    min={-180}
                                    max={180}
                                    value={lng}
                                    onChange={(event) => setLng(event.target.value)}
                                    required
                                />
                            </Form.Group>
                        </Col>
                    </Row>
                    <Form.Text>
                        {t.locationTip}
                    </Form.Text>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onClose}>
                        {t.cancel}
                    </Button>
                    <Button type="submit">{t.save}</Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default PlaceForm;
