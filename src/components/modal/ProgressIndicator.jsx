import React from 'react';
import { Box, Progress, Text } from '@mantine/core';

const ProgressIndicator = ({ currentStep, totalSteps }) => {
    const percentage = (currentStep / totalSteps) * 100;

    return (
        <Box mb="xl">
            <Progress value={percentage} size="sm" radius="xl" mb="xs" />
            <Text size="sm" c="dimmed" ta="right">
                Step {currentStep} of {totalSteps}
            </Text>
        </Box>
    );
};

export default ProgressIndicator;