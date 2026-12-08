import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';
import * as api from '../api';
import type { User } from '../types';
import { translations, type Language } from '../translations';

type LoginFormProps = {
    onLogin: (user: User) => void;
    onClose: () => void;
    language: Language;
};

const LoginForm = ({ onLogin, onClose, language }: LoginFormProps) => {
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const t = translations[language];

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
                        {isRegister ? t.register : t.login}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form.Group className="mb-3" controlId="name">
                        <Form.Label>{t.username}</Form.Label>
                        <Form.Control
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            autoFocus
                        />
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="password">
                        <Form.Label>{t.password}</Form.Label>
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
                            ? t.accountExists
                            : t.noAccount}
                    </Button>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onClose}>
                        {t.cancel}
                    </Button>
                    <Button type="submit">
                        {isRegister ? t.register : t.login}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default LoginForm;
