import './App.css'
import { AlbumCell } from "./components/AlbumCell.jsx";
import {Box, Button, Container, Flex, Grid, GridItem, Heading, Icon} from "@chakra-ui/react";
import { ExportAsImage } from "./ExportAsImage.js";
import {useEffect, useMemo, useRef, useState} from "react";
import ReactGA from "react-ga4";
import {SettingsDrawer} from "./components/SettingsDrawer.jsx";
import { DEFAULT_THEME } from "./themes.js";
import { Provider } from "./components/ui/provider.jsx";
import { isDarkColor } from "./colorUtils.js";

const STYLES_STORAGE_KEY = "chartStyles";

// Restore the user's saved chart settings, falling back to the default theme for anything missing or unreadable
function loadSavedStyles() {
    try {
        const saved = JSON.parse(localStorage.getItem(STYLES_STORAGE_KEY));
        if (saved && typeof saved === "object") {
            return { ...DEFAULT_THEME, ...saved };
        }
    } catch {
        // Ignore corrupt or inaccessible storage
    }
    return DEFAULT_THEME;
}
import { MdOutlineSaveAlt } from "react-icons/md";

ReactGA.initialize("G-MQPBH2HY6Q");

function App() {
    const topics = [
        'Favourite Album',
        'Best Narrative',
        'Favourite Cover Art',
        "I'll Listen Someday",
        'Personal Impact',
        'Bad Day Cure',
        "You Enjoy but Most Don't",
        "You Don't Enjoy but Most Do",
        'Underrated',
        'Overrated',
        "Not Usually My Thing, But...",
        'Best Instrumental',
        'Best Vocals',
        'Simple but Fun',
        'Best Mixtape',
        'Most Consistent Discography',
        'Biggest Letdown',
        'Biggest Surprise',
        'Best Soundtrack',
        'Most Unique',
        'Favourite Band',
        'Favourite Solo Artist',
        'Best EP',
        'Most Depressing'
    ]
    const wrapperRef = useRef(null);
    const [isSavingImage, setIsSavingImage] = useState(false);

    // Theme state
    const [styles, setStyles] = useState(loadSavedStyles)

    useEffect(() => {
        try {
            localStorage.setItem(STYLES_STORAGE_KEY, JSON.stringify(styles));
        } catch {
            // Storage may be full or blocked (e.g. some private browsing modes); settings just won't persist
        }
    }, [styles]);

    useEffect(() => {
        document.body.style.backgroundColor = styles.backgroundColor;
    }, [styles.backgroundColor]);

    // UI colour mode follows the chart: dark UI on dark backgrounds, light UI on light ones.
    // While a hex code is half-typed (invalid), keep whichever mode was last in use.
    const lastColorMode = useRef("light");
    const colorMode = useMemo(() => {
        const dark = isDarkColor(styles.backgroundColor);
        if (dark !== null) lastColorMode.current = dark ? "dark" : "light";
        return lastColorMode.current;
    }, [styles.backgroundColor]);

    return (
        <Provider forcedTheme={colorMode}>
        <Container pt={5} maxW={'7xl'} px={{ base: 2, sm: 4 }}>
            <Flex justifyContent={'center'} pb={3}>
                <Heading fontSize={{ base: 'xl', sm: '2xl' }} textAlign={'center'} color={styles.textColor} fontFamily={styles.fontFamily}>About Me Music Maker</Heading>
            </Flex>
            <Flex justifyContent={'center'}>
                <Box ref={wrapperRef} p={{ base: 2, sm: 3 }} bg={styles.backgroundColor} color={styles.textColor} fontWeight={styles.textIsBold === true ? 'semibold' : 'normal'} fontFamily={styles.fontFamily}>
                    <Grid
                        className={'music-grid'}
                        data-grid={'music-grid'}
                        templateColumns={{
                            base: 'repeat(2, minmax(0, 150px))',
                            sm: 'repeat(3, 150px)',
                            md: 'repeat(4, 150px)',
                            lg: 'repeat(6, 150px)',
                        }}
                        gap={3}
                        justifyContent={'center'}
                        maxW={'6xl'}
                    >
                        {
                            topics.map((topic, topicIndex) => (
                                <GridItem key={topicIndex} display={'flex'} justifyContent={'center'}>
                                    <AlbumCell styles={styles} title={topic} />
                                </GridItem>
                            ))
                        }
                    </Grid>
                </Box>
            </Flex>
            <Flex mt={5} pb={8} justifyContent={"center"} gap={5} flexWrap={'wrap'}>
                <SettingsDrawer styles={styles} setStyles={setStyles}/>
                <Button
                    variant={'surface'}
                    size={'xl'}
                    loading={isSavingImage}
                    loadingText={'Saving...'}
                    onClick={() => {
                        setIsSavingImage(true)
                        ExportAsImage(wrapperRef.current, setIsSavingImage)
                }}>
                    <Icon><MdOutlineSaveAlt/></Icon>
                    Save Image</Button>
            </Flex>
        </Container>
        </Provider>
    )
}

export default App
