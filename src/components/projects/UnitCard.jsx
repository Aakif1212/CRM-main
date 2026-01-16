import { ActionIcon, Badge, Menu } from "@mantine/core";
import { IconEdit, IconCopy, IconTrash, IconDotsVertical, IconBed, IconBath, IconRuler, IconCurrencyDollar } from "@tabler/icons-react";
import { modals } from '@mantine/modals';

const UnitCard = ({ unit, onEdit, onDuplicate, onDelete }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'Available':
                return 'green';
            case 'Sold':
                return 'red';
            case 'Reserved':
                return 'yellow';
            case 'Blocked':
                return 'gray';
            default:
                return 'blue';
        }
    };

    const handleDeleteClick = () => {
        modals.openConfirmModal({
            title: 'Delete Unit',
            centered: true,
            children: (
                <div className="text-sm text-gray-600">
                    Are you sure you want to delete unit <strong>{unit.unitNumber}</strong>? This action cannot be undone.
                </div>
            ),
            labels: { confirm: 'Delete', cancel: 'Cancel' },
            confirmProps: { color: 'red' },
            onConfirm: () => onDelete(unit.id),
        });
    };

    const formatPrice = (price, currency = 'USD') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
        }).format(price);
    };

    return (
        <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                {/* Left Section - Unit Info */}
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-xl font-bold text-gray-900">{unit.unitNumber}</h3>
                        <Badge color={getStatusColor(unit.availabilityStatus)} size="sm">
                            {unit.availabilityStatus}
                        </Badge>
                        <span className="text-sm text-gray-500">Floor {unit.floorNumber}</span>
                    </div>

                    <div className="grid grid-cols-4 gap-4 mb-3">
                        <div className="flex items-center gap-2">
                            <IconRuler size={18} className="text-gray-400" />
                            <div>
                                <div className="text-xs text-gray-500">Size</div>
                                <div className="font-semibold text-gray-900">{unit.unitSize} {unit.sizeUnit}</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <IconBed size={18} className="text-gray-400" />
                            <div>
                                <div className="text-xs text-gray-500">Bedrooms</div>
                                <div className="font-semibold text-gray-900">{unit.bedrooms}</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <IconBath size={18} className="text-gray-400" />
                            <div>
                                <div className="text-xs text-gray-500">Bathrooms</div>
                                <div className="font-semibold text-gray-900">{unit.bathrooms}</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <IconCurrencyDollar size={18} className="text-gray-400" />
                            <div>
                                <div className="text-xs text-gray-500">Price</div>
                                <div className="font-semibold text-gray-900">
                                    {formatPrice(unit.unitPrice, unit.currency)}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="flex items-center gap-2 flex-wrap">
                        {unit.hasBalcony && (
                            <Badge variant="light" color="blue" size="sm">Balcony</Badge>
                        )}
                        {unit.hasParking && (
                            <Badge variant="light" color="blue" size="sm">
                                Parking ({unit.parkingSpaces})
                            </Badge>
                        )}
                        {unit.airDirection && unit.airDirection.length > 0 && (
                            <Badge variant="light" color="cyan" size="sm">
                                {unit.airDirection.join(', ')}
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Right Section - Actions */}
                <div className="flex items-center gap-2">
                    {unit.sketchUrl && (
                        <a
                            href={unit.sketchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-16 h-16 border border-gray-200 rounded-lg overflow-hidden hover:border-blue-400 transition-colors"
                        >
                            <img
                                src={unit.sketchUrl}
                                alt="Unit Sketch"
                                className="w-full h-full object-cover"
                            />
                        </a>
                    )}

                    <Menu shadow="md" width={180} position="bottom-end">
                        <Menu.Target>
                            <ActionIcon variant="light" color="gray" size="lg">
                                <IconDotsVertical size={18} />
                            </ActionIcon>
                        </Menu.Target>

                        <Menu.Dropdown>
                            <Menu.Item
                                leftSection={<IconEdit size={16} />}
                                onClick={() => onEdit(unit)}
                            >
                                Edit Unit
                            </Menu.Item>
                            <Menu.Item
                                leftSection={<IconCopy size={16} />}
                                onClick={() => onDuplicate(unit)}
                            >
                                Duplicate
                            </Menu.Item>
                            <Menu.Divider />
                            <Menu.Item
                                color="red"
                                leftSection={<IconTrash size={16} />}
                                onClick={handleDeleteClick}
                                disabled={unit.availabilityStatus === 'Sold' || unit.availabilityStatus === 'Reserved'}
                            >
                                Delete Unit
                            </Menu.Item>
                        </Menu.Dropdown>
                    </Menu>
                </div>
            </div>

            {/* Contact Person */}
            {unit.contactName && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 text-sm font-semibold">
                                {unit.contactName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">{unit.contactName}</div>
                            <div className="text-xs text-gray-500">{unit.contactPhone}</div>
                        </div>
                        {unit.contactVerified && (
                            <Badge color="green" size="xs">Verified</Badge>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UnitCard;