// minimal Chrome API type declarations for the extension

declare namespace chrome {
  namespace tabs {
    interface QueryInfo {
      active?: boolean;
      currentWindow?: boolean;
    }

    interface Tab {
      id?: number;
      url?: string;
      title?: string;
    }

    function query(
      queryInfo: QueryInfo,
      callback?: (result: Tab[]) => void,
    ): Promise<Tab[]>;

    function sendMessage(
      tabId: number,
      message: any,
      callback?: (response: any) => void,
    ): Promise<any>;
  }

  namespace runtime {
    interface MessageSender {
      tab?: tabs.Tab;
      frameId?: number;
      url?: string;
    }

    interface OnMessage {
      addListener(
        callback: (
          message: any,
          sender: MessageSender,
          sendResponse: (response?: any) => void,
        ) => boolean | void,
      ): void;
    }

    interface OnInstalled {
      addListener(callback: (details: any) => void): void;
    }

    const onMessage: OnMessage;
    const onInstalled: OnInstalled;
  }

  namespace scripting {
    interface InjectionTarget {
      tabId: number;
      frameIds?: number[];
    }

    interface ScriptInjection {
      target: InjectionTarget;
      files?: string[];
      function?: Function;
    }

    function executeScript(injection: ScriptInjection): Promise<any>;
  }

  namespace tabs {
    interface OnUpdatedChangeInfo {
      status?: string;
      url?: string;
      pinned?: boolean;
      audible?: boolean;
      discarded?: boolean;
      autoDiscardable?: boolean;
      mutedInfo?: any;
      favIconUrl?: string;
      title?: string;
    }

    interface OnUpdated {
      addListener(
        callback: (
          tabId: number,
          changeInfo: OnUpdatedChangeInfo,
          tab: Tab,
        ) => void,
      ): void;
    }

    const onUpdated: OnUpdated;
  }
}
