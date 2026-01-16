import { useState } from "react";
import { Modal, NumberInput, Button, Text, Alert } from "@mantine/core";
import classesBtn from '../../styles/Button.module.css';
import classes from "../../styles/Demo.module.css";

const DuplicateUnitModal = ({ opened, onClose, onDuplicate, unit }) => {
    const [numberOfCopies, setNumberOfCopies] = useState(1);
    const [isLoading, setIsLoading] = useState(false);

    const handleDuplicate = async () => {
        if (numberOfCopies < 1 || numberOfCopies > 5) {
            return;
        }

        setIsLoading(true);
        try {
            await onDuplicate(numberOfCopies);
            setNumberOfCopies(1);
        } finally {
            setIsLoading(false);
        }
    };

    const generatePreview = () => {
        if (!unit || numberOfCopies < 1) return [];

        const unitNumber = unit.unitNumber;
        const match = unitNumber.match(/^([A-Z]+)-?(\d+)$/);

        if (!match) return [];

        const prefix = match[1];
        const startNumber = parseInt(match[2]);
        const numberLength = match[2].length;

        const previews = [];
        for (let i = 1; i <= numberOfCopies; i++) {
            const newNumber = (startNumber + i).toString().padStart(numberLength, '0');
            previews.push(`${prefix}-${newNumber}`);
        }

        return previews;
    };

    const previews = generatePreview();

    // Build unit description for display
    const getUnitDescription = () => {
        if (!unit) return 'this unit';
        const parts = [unit.unitNumber || 'Unit'];
        if (unit.unitSize) parts.push(`(${unit.unitSize})`);
        if (unit.bedrooms || unit.bathrooms) {
            parts.push(`- ${unit.bedrooms || 0} bed, ${unit.bathrooms || 0} bath`);
        }
        return parts.join(' ');
    };

    return (
        <Modal
            opened={opened}
            onClose={() => {
                setNumberOfCopies(1);
                onClose();
            }}
            title={
                <div className="text-xl text-left font-bold text-gray-900">
                    Duplicate Units
                </div>
            }
            size="md"
            padding="lg"
            centered
            styles={{
                root: {

                },
                content: {
                    background: '#F7FAFC',
                    padding: 0,
                    margin: 0,
                },
                header: {
                    background: '#F7FAFC',
                    margin: 0,
                    padding: 0,
                    height: '20px',
                    zIndex: 1000,
                    paddingTop: 10,

                }
            }}
        >
            <div className="space-y-4">
                {/* Source Unit Info */}
                {/* {unit && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <Text size="sm" className="text-gray-600 mb-1">
                            Duplicating unit:
                        </Text>
                        <Text size="lg" className="font-bold text-gray-900">
                            {unit.unitNumber}
                        </Text>
                        <div className="mt-2 flex gap-4 text-sm text-gray-600">
                            <span>{unit.unitSize} {unit.sizeUnit}</span>
                            <span>•</span>
                            <span>{unit.bedrooms} bed</span>
                            <span>•</span>
                            <span>{unit.bathrooms} bath</span>
                        </div>
                    </div>
                )} */}

                {/* Number of Copies Input */}
                <div>
                    <Text size="sm" className="font-semibold text-gray-900 mb-2">
                        How many copies of "{getUnitDescription()}" would you like to create?
                    </Text>

                    <NumberInput
                        label="Number of copies"
                        // description="Maximum 5 copies allowed"
                        placeholder="Enter number (1-5)"
                        value={numberOfCopies}
                        onChange={setNumberOfCopies}
                        min={1}
                        max={5}
                        required
                        classNames={classes}
                        styles={{
                            input: {
                                fontSize: '18px',
                                fontWeight: 600,
                            }
                        }}
                    />
                </div>

                {/* Preview Section */}
                {/* {previews.length > 0 && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <IconCopy size={18} className="text-blue-600" />
                            <Text size="sm" className="font-semibold text-blue-900">
                                Preview of new unit numbers:
                            </Text>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {previews.map((preview, index) => (
                                <div
                                    key={index}
                                    className="bg-white px-3 py-1.5 rounded-md border border-blue-200"
                                >
                                    <Text size="sm" className="font-mono font-semibold text-blue-700">
                                        {preview}
                                    </Text>
                                </div>
                            ))}
                        </div>
                    </div>
                )} */}

                {/* Warning Alert */}
                {/* <Alert
                    icon={<IconAlertCircle size={18} />}
                    color="yellow"
                    variant="light"
                >
                    <Text size="sm">
                        All unit details (size, bedrooms, price, etc.) will be copied. Only the unit number will change sequentially.
                    </Text>
                </Alert> */}

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4">
                    <Button

                        onClick={() => {
                            setNumberOfCopies(1);
                            onClose();
                        }}
                        disabled={isLoading}
                        className={classesBtn.buttonBackDraft}
                        styles={{
                            root: {
                                border: "1px solid #CBD5E1",
                                background: "white",
                                color: "#475569"
                            }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        className={classesBtn.buttonNext}
                        onClick={handleDuplicate}
                        disabled={numberOfCopies < 1 || numberOfCopies > 5 || isLoading}
                        styles={{
                            root: {
                                border: "1px solid #10D1FC",
                                background: "#10D1FC",
                                color: "#fff"
                            }
                        }}
                    >
                        Duplicate
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default DuplicateUnitModal;