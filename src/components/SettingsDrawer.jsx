import {
    Box,
    Button,
    CloseButton,
    Drawer,
    Icon,
    Input,
    Portal,
    Field,
    HStack,
    Switch,
    Text,
    VStack,
    Select, createListCollection
} from "@chakra-ui/react";
import { useMemo } from "react";
import {MdOutlineFormatPaint, MdOutlineLightMode, MdOutlineDarkMode, MdCheckCircle} from "react-icons/md";
import { debounce } from "throttle-debounce";
import { THEMES, DEFAULT_THEME } from "../themes.js";

// Drawer surfaces: light grey panel with white cards in light mode, near-black panel with dark grey cards in dark mode
const DRAWER_BG = { base: "#f4f4f6", _dark: "#111113" };
const CARD_BG = { base: "white", _dark: "#1c1c1f" };

// tileColor approximates the empty album tile colour each theme shows on the chart
const THEME_OPTIONS = [
    { key: 'light', label: 'Light', icon: <MdOutlineLightMode/>, tileColor: '#f4f4f5' },
    { key: 'dark', label: 'Dark', icon: <MdOutlineDarkMode/>, tileColor: '#27272a' },
];

// A clickable mini preview of the chart drawn in the theme's own colours
const ThemeCard = ({ theme, label, icon, tileColor, isActive, onSelect }) => (
    <Box
        as="button"
        type="button"
        aria-pressed={isActive}
        onClick={onSelect}
        flex={1}
        bg={theme.backgroundColor}
        color={theme.textColor}
        borderRadius="xl"
        border="1px solid"
        borderColor={isActive ? 'transparent' : 'border'}
        outline={isActive ? '2px solid' : 'none'}
        outlineColor="blue.500"
        outlineOffset="2px"
        p={2.5}
        cursor="pointer"
        textAlign="left"
        _focusVisible={{ outline: '2px solid', outlineColor: 'blue.500', outlineOffset: '2px' }}
    >
        <Box display="grid" gridTemplateColumns="repeat(4, 1fr)" gap={1} mb={2}>
            {Array.from({ length: 4 }).map((_, i) => (
                <Box
                    key={i}
                    aspectRatio="1 / 1"
                    bg={tileColor}
                    border={theme.imageBorder ? `1.5px solid ${theme.imageBorderColor}` : 'none'}
                />
            ))}
        </Box>
        <HStack justifyContent="space-between">
            <HStack gap={1.5}>
                <Icon boxSize={4}>{icon}</Icon>
                <Text fontSize="sm" fontWeight="semibold">{label}</Text>
            </HStack>
            {isActive && (
                <Icon boxSize={4} color="blue.500"><MdCheckCircle/></Icon>
            )}
        </HStack>
    </Box>
);

const SettingsDrawer = ({styles, setStyles}) => {
    // Highlight a theme button only while the chart's colours still match that preset
    const activeTheme = Object.keys(THEMES).find((key) => {
        const theme = THEMES[key];
        return styles.backgroundColor.toLowerCase() === theme.backgroundColor
            && styles.textColor.toLowerCase() === theme.textColor
            && styles.imageBorder === theme.imageBorder;
    });

    const updateStyles = (props) => {
        setStyles(prev => ({...prev, ...props}))
    }

    const debouncedUpdateStyles = useMemo(
        () => debounce(250, (props) => updateStyles(props)),
        [setStyles]
    );

    const fonts = createListCollection({
        items: [
            { label: "Sans-serif", value: "sans-serif"},
            { label: "Serif", value: "serif"},
            { label: "Monospace", value: "monospace"},
            { label: "Cursive", value: "cursive"},
        ]
    })

    return (
        <Drawer.Root preventScroll={false}>
            <Drawer.Trigger asChild>
                <Button
                    variant={'surface'}
                    size={'xl'}
                >
                    <Icon>
                        <MdOutlineFormatPaint/>
                    </Icon>
                    Customise
                </Button>
            </Drawer.Trigger>
            <Portal>
                <Drawer.Backdrop bg={'transparent'}/>
                <Drawer.Positioner>
                    <Drawer.Content bg={DRAWER_BG} color="fg" boxShadow="none">
                        <Drawer.Header bg={DRAWER_BG} pb={2}>
                            <Drawer.Title fontSize="lg" fontWeight="bold">Customise Chart</Drawer.Title>
                        </Drawer.Header>
                        <Drawer.Body bg={DRAWER_BG} px={4} py={4}>
                            <VStack minH={'100%'} gap={4} alignItems={'stretch'}>
                                {/* Theme presets */}
                                <HStack gap={3}>
                                    {THEME_OPTIONS.map(({ key, label, icon, tileColor }) => (
                                        <ThemeCard
                                            key={key}
                                            theme={THEMES[key]}
                                            label={label}
                                            icon={icon}
                                            tileColor={tileColor}
                                            isActive={activeTheme === key}
                                            onSelect={() => updateStyles(THEMES[key])}
                                        />
                                    ))}
                                </HStack>

                                {/* Group 1: Colours */}
                                <Box bg={CARD_BG} borderRadius="xl" p={4}>
                                    <VStack gap={4} alignItems="stretch">
                                        <Field.Root>
                                            <Field.Label fontSize="sm" fontWeight="medium">Background Colour</Field.Label>
                                            <HStack w={'100%'}>
                                                <Input w={12} h={10} p={0} m={0} type={'color'} value={styles.backgroundColor} onChange={(e) => debouncedUpdateStyles({backgroundColor: e.target.value})}/>
                                                <Input fontSize={{ base: "16px", sm: "sm" }} value={styles.backgroundColor} onChange={(e) => debouncedUpdateStyles({backgroundColor: e.target.value})}/>
                                            </HStack>
                                        </Field.Root>
                                        <Field.Root>
                                            <Field.Label fontSize="sm" fontWeight="medium">Text Colour</Field.Label>
                                            <HStack w={'100%'}>
                                                <Input w={12} h={10} p={0} m={0} type={'color'} value={styles.textColor} onChange={(e) => debouncedUpdateStyles({textColor: e.target.value})}/>
                                                <Input fontSize={{ base: "16px", sm: "sm" }} value={styles.textColor} onChange={(e) => debouncedUpdateStyles({textColor: e.target.value})}/>
                                            </HStack>
                                        </Field.Root>
                                    </VStack>
                                </Box>

                                {/* Group 2: Typography */}
                                <Box bg={CARD_BG} borderRadius="xl" p={4}>
                                    <VStack gap={4} alignItems="stretch">
                                        <Field.Root>
                                            <Field.Label fontSize="sm" fontWeight="medium">Text Font</Field.Label>
                                            <Select.Root
                                                collection={fonts}
                                                value={[styles.fontFamily ?? "sans-serif"]}
                                                onValueChange={(e) => updateStyles({fontFamily: e.value[0] === "sans-serif" ? null : e.value[0]})}>
                                                <Select.HiddenSelect/>
                                                <Select.Control>
                                                    <Select.Trigger>
                                                        <Select.ValueText fontFamily={styles.fontFamily ?? "sans-serif"} style={{ fontFamily: styles.fontFamily ?? "sans-serif" }}/>
                                                    </Select.Trigger>
                                                    <Select.IndicatorGroup>
                                                        <Select.Indicator/>
                                                    </Select.IndicatorGroup>
                                                </Select.Control>
                                                <Select.Positioner>
                                                    <Select.Content bg={CARD_BG} border="1px solid" borderColor="border" boxShadow="none">
                                                        {fonts.items.map((font) => (
                                                            <Select.Item
                                                                item={font}
                                                                key={font.value}
                                                                fontFamily={font.value}
                                                                style={{ fontFamily: font.value }}
                                                            >
                                                                <Select.ItemText fontFamily={font.value} style={{ fontFamily: font.value }}>
                                                                    {font.label}
                                                                </Select.ItemText>
                                                                <Select.ItemIndicator />
                                                            </Select.Item>
                                                        ))}
                                                    </Select.Content>
                                                </Select.Positioner>
                                            </Select.Root>
                                        </Field.Root>
                                        <Switch.Root
                                            checked={styles.textIsBold}
                                            onCheckedChange={(e) => updateStyles({textIsBold: e.checked})}
                                            display="flex"
                                            alignItems="center"
                                            justifyContent="space-between"
                                            w="100%"
                                        >
                                            <Switch.Label cursor="pointer" fontSize="sm" fontWeight="medium">Bold Text</Switch.Label>
                                            <Switch.HiddenInput/>
                                            <Switch.Control/>
                                        </Switch.Root>
                                    </VStack>
                                </Box>

                                {/* Group 3: Image Borders */}
                                <Box bg={CARD_BG} borderRadius="xl" p={4}>
                                    <VStack gap={4} alignItems="stretch">
                                        <Switch.Root
                                            checked={styles.imageBorder}
                                            onCheckedChange={(e) => updateStyles({imageBorder: e.checked})}
                                            display="flex"
                                            alignItems="center"
                                            justifyContent="space-between"
                                            w="100%"
                                        >
                                            <Switch.Label cursor="pointer" fontSize="sm" fontWeight="medium">Image Border</Switch.Label>
                                            <Switch.HiddenInput/>
                                            <Switch.Control/>
                                        </Switch.Root>
                                        {styles.imageBorder && (
                                            <Field.Root pt={1}>
                                                <Field.Label fontSize="sm" fontWeight="medium">Image Border Colour</Field.Label>
                                                <HStack w={'100%'}>
                                                    <Input w={12} h={10} p={0} m={0} type={'color'} value={styles.imageBorderColor} onChange={(e) => debouncedUpdateStyles({imageBorderColor: e.target.value})}/>
                                                    <Input fontSize={{ base: "16px", sm: "sm" }} value={styles.imageBorderColor} onChange={(e) => debouncedUpdateStyles({imageBorderColor: e.target.value})}/>
                                                </HStack>
                                            </Field.Root>
                                        )}
                                    </VStack>
                                </Box>

                                <Button colorPalette={'red'} alignSelf={'center'} variant={'surface'} mt="auto" mb={2} onClick={() => {
                                    updateStyles(DEFAULT_THEME)
                                }}>Reset Styles to Default</Button>
                            </VStack>
                        </Drawer.Body>
                        <Drawer.CloseTrigger asChild>
                            <CloseButton size="sm" />
                        </Drawer.CloseTrigger>
                    </Drawer.Content>
                </Drawer.Positioner>
            </Portal>
        </Drawer.Root>
    )
}

export {SettingsDrawer}