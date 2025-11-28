import { IChartingLibraryWidget } from '@/public/charting_library/charting_library';

export async function createVolume(widget: IChartingLibraryWidget) {
  await widget.chart().createStudy('Volume', false, true);

  const panes = widget.chart().getPanes();
  const volumePane = panes[1];
  volumePane?.setHeight(100);
}
