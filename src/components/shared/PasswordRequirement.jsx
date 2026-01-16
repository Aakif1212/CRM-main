import { Text } from '@mantine/core'
import { IconCheck, IconX } from '@tabler/icons-react'
import React from 'react'

const PasswordRequirement = ({ meets, label }) => {
    return (
        <Text size="xs" color={meets ? "teal" : "red"} className="flex items-center gap-1">
            {meets ? <IconCheck size={14} /> : <IconX size={14} />} {label}
        </Text>
    )
}

export default PasswordRequirement