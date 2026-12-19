import { unstable_cache } from 'next/cache';
import k3s from '../adapter/kubernetes-api.adapter';

class NodeSummaryCacheService {
  private readonly inFlight = new Map<string, Promise<unknown>>();
  readonly getCachedSummary = unstable_cache((nodeName: string) => this.getFreshSummary(nodeName), ['node-summary'], { revalidate: 20 });

  getFreshSummary = (nodeName: string): Promise<unknown> => {
    const existing = this.inFlight.get(nodeName);
    if (existing) {
      return existing;
    }

    const request = k3s.getNodeSummary(nodeName).finally(() => this.inFlight.delete(nodeName));
    this.inFlight.set(nodeName, request);
    return request;
  };
}

const nodeSummaryCacheService = new NodeSummaryCacheService();
export default nodeSummaryCacheService;
