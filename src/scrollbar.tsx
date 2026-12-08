import type {ReactNode} from 'react';
import {Box, Text} from 'ink';
import type {ScrollbarProps} from './types.js';

const scrollbarStyles = {
	block: {thumb: '█', track: '░'},
	line: {thumb: '│', track: ' '},
	thick: {thumb: '┃', track: '╏'},
	dots: {thumb: '●', track: '·'},
} as const;

type RenderOptions = {
	viewportHeight: number;
	contentHeight: number;
	offset: number;
	thumb: string;
	track: string;
	isFocused: boolean;
	thumbColor?: string | undefined;
	thumbDimColor?: string | undefined;
	trackColor?: string | undefined;
};

function resolveColor(isThumb: boolean, options: RenderOptions): string | undefined {
	if (isThumb) {
		return options.isFocused ? options.thumbColor : options.thumbDimColor;
	}

	return options.trackColor;
}

function renderHalfLineScrollbar(options: RenderOptions): ReactNode[] {
	const {viewportHeight, contentHeight, offset, thumb, track} = options;
	const halfViewport = viewportHeight * 2;
	const halfThumbHeight = Math.max(1, Math.round(halfViewport * (viewportHeight / contentHeight)));
	const halfMaxThumbOffset = halfViewport - halfThumbHeight;
	const halfMaxScrollOffset = contentHeight - viewportHeight;
	const halfThumbOffset = halfMaxScrollOffset === 0
		? 0
		: Math.round((offset / halfMaxScrollOffset) * halfMaxThumbOffset);

	const lines: ReactNode[] = [];
	for (let index = 0; index < viewportHeight; index++) {
		const cellTop = index * 2;
		const cellBottom = (index * 2) + 1;

		const isTopInThumb = cellTop >= halfThumbOffset && cellTop < halfThumbOffset + halfThumbHeight;
		const isBottomInThumb = cellBottom >= halfThumbOffset && cellBottom < halfThumbOffset + halfThumbHeight;

		let character: string;
		if (isTopInThumb && isBottomInThumb) {
			character = thumb;
		} else if (isTopInThumb) {
			character = '▀';
		} else if (isBottomInThumb) {
			character = '▄';
		} else {
			character = track;
		}

		const isThumbCell = isTopInThumb || isBottomInThumb;
		const color = resolveColor(isThumbCell, options);
		lines.push(<Text key={index} {...(color === undefined ? {} : {color})}>{character}</Text>);
	}

	return lines;
}

function renderIntegerScrollbar(options: RenderOptions): ReactNode[] {
	const {viewportHeight, contentHeight, offset, thumb, track} = options;
	const thumbHeight = Math.max(
		1,
		Math.round(viewportHeight * (viewportHeight / contentHeight)),
	);
	const maxThumbOffset = viewportHeight - thumbHeight;
	const maxScrollOffset = contentHeight - viewportHeight;
	const thumbOffset
		= maxScrollOffset === 0
			? 0
			: Math.round((offset / maxScrollOffset) * maxThumbOffset);

	const lines: ReactNode[] = [];
	for (let index = 0; index < viewportHeight; index++) {
		const isThumb = index >= thumbOffset && index < thumbOffset + thumbHeight;
		const character = isThumb ? thumb : track;
		const color = resolveColor(isThumb, options);
		lines.push(<Text key={index} {...(color === undefined ? {} : {color})}>{character}</Text>);
	}

	return lines;
}

export function Scrollbar({
	contentHeight,
	viewportHeight,
	offset,
	isFocused,
	// eslint-disable-next-line unicorn/prefer-default-parameters -- a default skips null; JS callers passing null must still get block
	scrollbarStyle,
	thumbCharacter,
	trackCharacter,
	thumbColor,
	thumbDimColor,
	trackColor,
}: ScrollbarProps) {
	if (contentHeight <= viewportHeight) {
		return null;
	}

	const style = scrollbarStyles[scrollbarStyle ?? 'block'];
	const thumb = thumbCharacter ?? style.thumb;
	const track = trackCharacter ?? style.track;
	const renderOptions: RenderOptions = {
		viewportHeight,
		contentHeight,
		offset,
		thumb,
		track,
		isFocused,
		thumbColor,
		thumbDimColor,
		trackColor,
	};

	// Use half-line precision only for block style without custom thumbCharacter
	const isUseHalfLine = (scrollbarStyle ?? 'block') === 'block' && thumbCharacter === undefined;

	const lines = isUseHalfLine
		? renderHalfLineScrollbar(renderOptions)
		: renderIntegerScrollbar(renderOptions);

	const isNeedsGap = (scrollbarStyle ?? 'block') !== 'block';

	return (
		<Box flexDirection='column' flexShrink={0} width={1} marginLeft={isNeedsGap ? 1 : 0} aria-hidden>
			{lines}
		</Box>
	);
}
