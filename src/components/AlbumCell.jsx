import { Box, Button, HStack, Image, Input, Popover, Portal, Text, VStack } from "@chakra-ui/react";
import {useState, useCallback, useMemo} from "react";
import axios from "axios";
import { debounce } from "throttle-debounce";
import {Harmonizer} from "color-harmony";
const harmonizer = new Harmonizer();

function getPlaceholderColors(bgColor) {
    if (!bgColor) return { bg: '#f4f4f5', hover: '#e4e4e7' };
    const hex = bgColor.trim().toLowerCase();
    if (hex === '#ffffff' || hex === '#fff' || hex === '#fafafa' || hex === '#f8fafc') {
        return { bg: '#f4f4f5', hover: '#e4e4e7' };
    }
    try {
        const tints = harmonizer.tints(bgColor, 'complementary');
        if (tints[1] && tints[1].toLowerCase() === hex) {
            const shades = harmonizer.shades(bgColor, 'complementary');
            return { bg: shades[1] || '#f4f4f5', hover: shades[3] || '#e4e4e7' };
        }
        return { bg: tints[1], hover: tints[3] };
    } catch {
        return { bg: '#f4f4f5', hover: '#e4e4e7' };
    }
}

const AlbumCell = ({title, styles}) => {
    const [albumURL, setAlbumURL] = useState("");
    const [albumSearchResults, setAlbumSearchResults] = useState([]);

    const placeholderColors = useMemo(
        () => getPlaceholderColors(styles.backgroundColor),
        [styles.backgroundColor]
    );

    //Used for popover
    const [open, setOpen] = useState(false);

    const returnAlbumSearch = useCallback(
        debounce(300, (searchTerm) => {
            if (!searchTerm) return;
            axios.get(`https://ws.audioscrobbler.com/2.0/?method=album.search&album=${encodeURIComponent(searchTerm)}&api_key=${import.meta.env.VITE_LASTFM_API_KEY}&format=json`)
                .then(response => {
                    setAlbumSearchResults(response.data.results.albummatches.album);
                })
                .catch(err => console.error(err));
        }),
        []
    );

    return (
        <VStack maxW={'150px'} w={'100%'} alignItems={'center'}>
            <Popover.Root lazyMount unmountOnExit open={open} onOpenChange={(e) => setOpen(e.open)}>
                <Popover.Trigger asChild>
                    <VStack gap={1} maxW={'150px'} w={'100%'} alignItems={'center'} cursor={'pointer'}>
                        {
                            albumURL !== "" ?
                                <Image border={styles.imageBorder === false ? 'none' : `2px solid ${styles.imageBorderColor}`} className={'album-img'} width={150} height={150} maxW={'100%'} aspectRatio={'1/1'} src={albumURL} alt="" />
                                :
                                <Box border={styles.imageBorder === false ? 'none' : `2px solid ${styles.imageBorderColor}`} className={'placeholder-img'} width={150} height={150} maxW={'100%'} aspectRatio={'1/1'} backgroundColor={placeholderColors.bg} _hover={{'backgroundColor': placeholderColors.hover}}/>
                        }
                        <Text className={'album-title'} h={'2.5em'} maxW={'150px'} w={'100%'} lineHeight={'1.2'} textAlign={'center'}>{title}</Text>
                    </VStack>
                </Popover.Trigger>
                <Portal>
                    <Popover.Positioner>
                        <Popover.Content maxH={350} maxW={'min(320px, 90vw)'} display={'flex'} flexDirection={'column'}>
                            <Popover.Arrow />
                            <Box p={2} flexShrink={0}>
                                <HStack alignItems={'center'} justifyContent={'space-between'}>
                                    <Popover.Title fontWeight={"semibold"} fontSize={16} pl={1}>{title}</Popover.Title>
                                    {
                                        albumURL &&
                                        <Button onClick={() => {
                                            setAlbumURL("")
                                        }} size={'2xs'} colorPalette={'red'} variant={'surface'} mr={1}>Clear</Button>
                                    }
                                </HStack>
                                <Input fontSize={{ base: "16px", sm: "sm" }} mt={2} placeholder={'Search for album or artist names...'} variant={'outline'} onChange={(e) => {
                                    const value = e.target.value;
                                    returnAlbumSearch(value);
                                }} />
                            </Box>
                            {albumSearchResults.length > 0 && (
                                <Popover.Body p={1} overflow={'scroll'} flex={1}>
                                {
                                    albumSearchResults.map((album) => (
                                         <Box _hover={{backgroundColor: "bg.muted"}} p={2} borderRadius={'md'} className={'popover-card-item'} onClick={() => {
                                             setAlbumURL(album.image[3]['#text'])
                                             setOpen(false)
                                         }}>
                                             <HStack gap={3}>
                                                 <Image
                                                     borderRadius={'sm'}
                                                     boxSize={"40px"}
                                                     fallback={<Box boxSize="40px" bg="bg.emphasized" borderRadius="sm" />}
                                                     src={album.image[2]['#text'] || null} />
                                                 <VStack gap={0} align={'start'} overflow={'hidden'}>
                                                     <Text maxW={215} fontSize={'sm'} whiteSpace={'nowrap'} overflow={'hidden'} textOverflow={'ellipsis'}>{album.name}</Text>
                                                     <Text maxW={215} fontSize={'xs'} whiteSpace={'nowrap'} overflow={'hidden'} textOverflow={'ellipsis'} color={'fg.muted'}>{album.artist}</Text>
                                                </VStack>
                                            </HStack>
                                        </Box>
                                    ))
                                }
                            </Popover.Body>
                            )}
                        </Popover.Content>
                    </Popover.Positioner>
                </Portal>
            </Popover.Root>
        </VStack>
    )
}

export { AlbumCell }