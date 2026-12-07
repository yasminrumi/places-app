import { Button, ListGroup } from 'react-bootstrap';
import type { Place, User } from '../types';
import { translations, type Language } from '../translations';

type PlaceListProps = {
    places: Place[];
    selectedId: number | null;
    user: User | null;
    onSelect: (id: number) => void;
    onEdit: (place: Place) => void;
    onDelete: (place: Place) => void;
    language: Language;
};

const PlaceList = ({
    places,
    selectedId,
    user,
    onSelect,
    onEdit,
    onDelete,
    language,
}: PlaceListProps) => {
    const t = translations[language];

    if (places.length === 0) {
        return <p className="p-3 text-secondary">{t.noPlaces}</p>;
    }

    return (
        <ListGroup variant="flush">
            {places.map((p) => (
                <ListGroup.Item
                    key={p.ID}
                    id={'place-' + p.ID}
                    active={p.ID === selectedId}
                >
                    <button
                        type="button"
                        className="w-100 text-start border-0 p-0 bg-transparent text-reset"
                        aria-pressed={p.ID === selectedId}
                        onClick={() => onSelect(p.ID)}
                    >
                        <div className="fw-semibold">{p.Name}</div>
                        <small>
                            {p.Latitude.toFixed(4)}, {p.Longitude.toFixed(4)}
                        </small>
                    </button>

                    {/* only the owner can edit / delete */}
                    {user?.ID === p.UserID && (
                        <div className="mt-2 d-flex gap-2">
                            <Button
                                size="sm"
                                variant="light"
                                onClick={() => onEdit(p)}
                            >
                                {t.edit}
                            </Button>
                            <Button
                                size="sm"
                                variant="danger"
                                onClick={() => onDelete(p)}
                            >
                                {t.delete}
                            </Button>
                        </div>
                    )}
                </ListGroup.Item>
            ))}
        </ListGroup>
    );
};

export default PlaceList;
