import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';
import type { PlaceInput } from '../types';

type PlaceFormProps = {
    title: string;
    initial: PlaceInput;
    onSave: (place: PlaceInput) => Promise<void>;
    onClose: () => void;
};

// Used both for adding a new place and editing an existing one
const PlaceForm = ({ title, initial, onSave, onClose }: PlaceFormProps) => {
    const [name, setName] = useState(initial.Name);
    const [lat, setLat] = useState(String(initial.Latitude));
    const [lng, setLng] = useState(String(initial.Longitude));
    const [error, setError] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            await onSave({
                Name: name.trim(),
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
                        <Form.Label>Name</Form.Label>
                        <Form.Control
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            autoFocus
                        />
                    </Form.Group>
                    <Row>
                        <Col>
                            <Form.Group controlId="latitude">
                                <Form.Label>Latitude</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="any"
                                    min={-90}
                                    max={90}
                                    value={lat}
                                    onChange={(e) => setLat(e.target.value)}
                                    required
                                />
                            </Form.Group>
                        </Col>
                        <Col>
                            <Form.Group controlId="longitude">
                                <Form.Label>Longitude</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="any"
                                    min={-180}
                                    max={180}
                                    value={lng}
                                    onChange={(e) => setLng(e.target.value)}
                                    required
                                />
                            </Form.Group>
                        </Col>
                    </Row>
                    <Form.Text>
                        Tip: you can also click on the map to choose the
                        location.
                    </Form.Text>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit">Save</Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default PlaceForm;
