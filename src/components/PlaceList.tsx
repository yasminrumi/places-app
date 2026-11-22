import { Button, ListGroup } from 'react-bootstrap';
import type { Place, User } from '../types';

type PlaceListProps = {
    places: Place[];
    selectedId: number | null;
    user: User | null;
    onSelect: (id: number) => void;
    onEdit: (place: Place) => void;
    onDelete: (place: Place) => void;
};

const PlaceList = ({
    places,
    selectedId,
    user,
    onSelect,
    onEdit,
    onDelete,
}: PlaceListProps) => {
    if (places.length === 0) {
        return <p className="p-3 text-secondary">No places yet.</p>;
    }

    return (
        <ListGroup variant="flush">
            {places.map((p) => (
                <ListGroup.Item
                    key={p.ID}
                    id={'place-' + p.ID}
                    action
                    as="div"
                    role="button"
                    active={p.ID === selectedId}
                    onClick={() => onSelect(p.ID)}
                >
                    <div className="fw-semibold">{p.Name}</div>
                    <small>
                        {p.Latitude.toFixed(4)}, {p.Longitude.toFixed(4)}
                    </small>

                    {/* only the owner can edit / delete */}
                    {user?.ID === p.UserID && (
                        <div className="mt-2 d-flex gap-2">
                            <Button
                                size="sm"
                                variant="light"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit(p);
                                }}
                            >
                                Edit
                            </Button>
                            <Button
                                size="sm"
                                variant="danger"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(p);
                                }}
                            >
                                Delete
                            </Button>
                        </div>
                    )}
                </ListGroup.Item>
            ))}
        </ListGroup>
    );
};

export default PlaceList;
