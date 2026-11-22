import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';
import * as api from '../api';
import type { User } from '../types';

type LoginFormProps = {
    onLogin: (user: User) => void;
    onClose: () => void;
};

const LoginForm = ({ onLogin, onClose }: LoginFormProps) => {
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            const user = isRegister
                ? await api.register(name, password)
                : await api.login(name, password);
            onLogin(user);
        } catch (err) {
            setError((err as Error).message);
        }
    };

    return (
        <Modal show onHide={onClose} centered fullscreen="sm-down">
            <Form onSubmit={handleSubmit}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        {isRegister ? 'Register' : 'Login'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form.Group className="mb-3" controlId="name">
                        <Form.Label>Username</Form.Label>
                        <Form.Control
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            autoFocus
                        />
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="password">
                        <Form.Label>Password</Form.Label>
                        <Form.Control
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Form.Group>
                    <Button
                        variant="link"
                        className="p-0"
                        onClick={() => setIsRegister(!isRegister)}
                    >
                        {isRegister
                            ? 'Already have an account? Log in'
                            : 'No account? Register'}
                    </Button>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit">
                        {isRegister ? 'Register' : 'Login'}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default LoginForm;
