import type { Orbital } from '../chemistry/quantum/hydrogen'
import { sampleCloud } from '../chemistry/quantum/cloud'
import { isosurface } from '../chemistry/quantum/surface'
export type Request = { orbital: Orbital; resolution: number; count: number }
export type Model = ReturnType<typeof sampleCloud> & ReturnType<typeof isosurface>
self.onmessage = ({ data }: MessageEvent<Request>) => {
  const { orbital, resolution, count } = data
  const cloud = sampleCloud(orbital, count)
  const mesh = isosurface(orbital, cloud.extent, cloud.threshold, resolution)
  const model = { ...cloud, ...mesh }
  self.postMessage(model, {
    transfer: [
      model.points.buffer,
      model.sign.buffer,
      model.vertices.buffer,
      model.phase.buffer,
      model.faces.buffer,
    ],
  })
}
