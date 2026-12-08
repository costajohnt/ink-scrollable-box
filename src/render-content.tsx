import type {ReactNode} from 'react';
import {Box, Text} from 'ink';
import {MeasurableItem} from './measurable-item.js';

type ScrollContentProps = {
	lines?: string[] | undefined;
	childrenArray: ReactNode[];
	measureChildren: boolean;
	scrollOffset: number;
	effectiveHeight: number;
	contentHeight: number;
	overscan: number;
	onItemMeasure: (index: number, height: number) => void;
};

// Lines mode is one terminal row per entry, so a rendered entry must not
// wrap or break: newlines show as spaces and wide rows are truncated.
function toRow(line: string): string {
	return line.replaceAll(/\r?\n/g, ' ');
}

export function ScrollContent({
	lines,
	childrenArray,
	measureChildren,
	scrollOffset,
	effectiveHeight,
	contentHeight,
	overscan,
	onItemMeasure,
}: ScrollContentProps) {
	if (measureChildren) {
		return (
			<Box flexDirection='column' flexGrow={1} marginTop={-scrollOffset}>
				{childrenArray.map((child, index) => (
					<MeasurableItem
						key={index}
						onMeasure={h => {
							onItemMeasure(index, h);
						}}
					>
						{child}
					</MeasurableItem>
				))}
			</Box>
		);
	}

	const visibleContent = lines
		? lines
			.slice(scrollOffset, scrollOffset + effectiveHeight)
			.map((line, index) => (
				<Text wrap='truncate-end' key={`line-${scrollOffset + index}`}>{toRow(line)}</Text>
			))
		: childrenArray.slice(scrollOffset, scrollOffset + effectiveHeight);

	// Overscan: pre-render extra items above and below the viewport in
	// zero-height hidden boxes so they exist in React's VDOM for faster
	// reconciliation when they scroll into view.
	const overscanAboveStart = Math.max(0, scrollOffset - overscan);
	const overscanBelowEnd = Math.min(contentHeight, scrollOffset + effectiveHeight + overscan);

	const overscanAbove = overscan > 0 && overscanAboveStart < scrollOffset
		? (
			<Box height={0} overflowY='hidden' flexDirection='column' aria-hidden>
				{lines
					? lines.slice(overscanAboveStart, scrollOffset).map((line, index) => (
						<Text wrap='truncate-end' key={`os-above-${overscanAboveStart + index}`}>{toRow(line)}</Text>
					))
					: childrenArray.slice(overscanAboveStart, scrollOffset)}
			</Box>
		)
		: null;

	const overscanBelow = overscan > 0 && scrollOffset + effectiveHeight < overscanBelowEnd
		? (
			<Box height={0} overflowY='hidden' flexDirection='column' aria-hidden>
				{lines
					? lines.slice(scrollOffset + effectiveHeight, overscanBelowEnd).map((line, index) => (
						<Text wrap='truncate-end' key={`os-below-${scrollOffset + effectiveHeight + index}`}>{toRow(line)}</Text>
					))
					: childrenArray.slice(scrollOffset + effectiveHeight, overscanBelowEnd)}
			</Box>
		)
		: null;

	return (
		<>
			{overscanAbove}
			{visibleContent}
			{overscanBelow}
		</>
	);
}
