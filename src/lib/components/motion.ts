export function prefersReducedMotion(): boolean {
	return (
		typeof window !== 'undefined' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

export function onReducedMotionChange(callback: (reduced: boolean) => void): () => void {
	if (typeof window === 'undefined') {
		return () => {};
	}
	const query = window.matchMedia('(prefers-reduced-motion: reduce)');
	const handler = (event: MediaQueryListEvent) => callback(event.matches);
	query.addEventListener('change', handler);
	return () => query.removeEventListener('change', handler);
}
