/**
 * Keeps charts responsive by reducing dense time series while always
 * preserving the first and last points.
 */
export function downsampleSeries<T>(data: T[], maxPoints: number): T[] {
    if (data.length <= maxPoints) {
        return data;
    }

    // Calculate how many points to skip to keep the total under maxPoints
    const step = Math.ceil(data.length / maxPoints);

    return data.filter((_, index, arr) =>
        // Always keep the first point, the last point, and every 'step' point
        index === 0 || index === arr.length - 1 || index % step === 0
    );
}
